/* =========================================================
   MUNDO: mapas del capítulo 1 (3.º de Primaria)
   Leyenda del suelo:
   .  hierba     "  hierba alta (enemigos)   *  flores
   :  camino     s  arena    ~  agua    =  puente
   w  madera     q  baldosa  c  moqueta  r  alfombra  m  felpudo
   X  muro oscuro            W  pared interior
   ========================================================= */
const WORLD = (() => {
/* la ciudad se abre cuando el alumno acaba la leyenda Y el profe la abre (js/config.js, panel del profe o modo profe) */
const FLAGS = { ciudad: !!(window.GAME_CONFIG && window.GAME_CONFIG.ciudadAbierta), cueva: !!(window.GAME_CONFIG && window.GAME_CONFIG.cuevaAbierta), libreta: !!(window.GAME_CONFIG && window.GAME_CONFIG.libretaAbierta) };
const cityOpen = S => !!S && (S.sq | 0) >= 6 && FLAGS.ciudad;
/* la cueva del Trol se abre cuando el alumno acaba la ciudad (cq 20) Y el profe la abre (panel o config.js) */
const caveOpen = S => !!S && (S.cq | 0) >= 20 && FLAGS.cueva;
/* refugios: tiendas de campaña donde reapareces si pierdes un duelo (en lugar de volver a casa) */
const REFUGIOS = {
  bs: { map: 'bosque', x: 6, y: 32, dir: 'down', name: 'Refugio del sur del bosque' },
  bn: { map: 'bosque', x: 14, y: 6, dir: 'down', name: 'Refugio del norte del bosque' },
  ci: { map: 'ciudad', x: 28, y: 22, dir: 'down', name: 'Refugio de Concordia' }
};
function map(id, name, w, h, fill, opt = {}) {
  const g = Array.from({ length: h }, () => Array(w).fill(fill));
  const m = { id, name, w, h, g, objs: [], npcs: [], warps: [], indoor: !!opt.indoor, enc: opt.enc || null };
  m.rect = (t, x, y, ww, hh) => { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) if (j >= 0 && j < h && i >= 0 && i < w) g[j][i] = t; return m; };
  m.obj = (type, x, y, extra = {}) => { m.objs.push({ type, x, y, ...extra }); return m; };
  m.sign = (x, y, lines) => m.obj('sign', x, y, { lines });
  m.npc = (id, name, x, y, look, lines, extra = {}) => { m.npcs.push({ id, name, x, y, look, lines, dir: extra.dir || 'down', wander: extra.wander || 0, show: extra.show }); return m; };
  m.trainer = (id, name, x, y, look, dir, range, o) => { m.npcs.push({ id, name, x, y, look, dir, wander: 0, lines: o.after, show: o.show, trainer: { range, topic: 'repaso', ...o } }); return m; };
  m.warp = (x, y, to, tx, ty, dir = 'down') => { m.warps.push({ x, y, to, tx, ty, dir }); return m; };
  m.building = (kind, x, y, w2, h2, door, to, tx, ty, num) => { m.obj('building', x, y, { kind, w: w2, h: h2, door, num }); return m.warp(x + door, y + h2 - 1, to, tx, ty, 'up'); };
  m.decor = (kind, x, y, w2, h2, door, extra = {}) => m.obj('building', x, y, { kind, w: w2, h: h2, door, ...extra }); // edificio que no se puede abrir
  m.gap = (x, y) => { m.objs = m.objs.filter(o => !(o.type == 'tree' && o.x == x && o.y == y)); return m; }; // abre un hueco en el borde de árboles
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
  lola: { hair: '#f0c040', cap: '#e85a8a', shirt: '#4ab0c0', pants: '#5a4a7a' },
  guarda: { hair: '#6a4a2a', cap: '#3a7a3a', shirt: '#4a8a4a', pants: '#5a4a30', shoes: '#3a2a1a' },
  policia: { hair: '#2a2230', cap: '#2a4a8a', shirt: '#4a6ab0', pants: '#2a3448', shoes: '#2a2230' },
  alcalde: { hair: '#c8c8d0', shirt: '#2a2a3a', pants: '#2a2a3a', shoes: '#1a1a22', glasses: true },
  inspectora: { hair: '#5a2a1a', cap: '#1a2a5a', shirt: '#2f4f8f', pants: '#1a2438', shoes: '#1a1a22', skin: '#e8b088' },
  poli1: { hair: '#2a2230', cap: '#2a4a8a', shirt: '#4a6ab0', pants: '#2a3448', shoes: '#2a2230', skin: '#c88a5a' },
  poli2: { hair: '#7a3a1a', cap: '#2a4a8a', shirt: '#4a6ab0', pants: '#2a3448', shoes: '#2a2230', skin: '#f6d0b0' },
  poli3: { hair: '#c0702a', cap: '#2a4a8a', shirt: '#4a6ab0', pants: '#2a3448', shoes: '#2a2230' },
  guia: { hair: '#2a2230', cap: '#3a7ad8', shirt: '#f0b43a', pants: '#2a3448', skin: '#e8b088' },
  gruñon: { hair: '#6a6a72', cap: '#8a8a94', shirt: '#7a6a4a', pants: '#3a3a44', shoes: '#2a2a30', skin: '#e8b088' },
  alba: { hair: '#e8c040', shirt: '#d84a8a', pants: '#2a2a3a', shoes: '#f4f4f4', skin: '#f6d0b0' },
  zoe: { hair: '#1e1a20', cap: '#e8a030', shirt: '#58b0e0', pants: '#3a3a48', skin: '#c88a5a' },
  gael: { hair: '#2a2230', shirt: '#e8a030', pants: '#4a3a5a', cap: '#58ac4a' },
  vega: { hair: '#c8c8d0', shirt: '#3a3a8a', pants: '#2a3448', glasses: true },
  flora: { hair: '#c0702a', shirt: '#58ac4a', pants: '#5a4030', skin: '#f6d0b0' },
  dora: { hair: '#1e1a20', shirt: '#e0503e', pants: '#3a5a9a', skin: '#c88a5a' },
  testigo: { hair: '#8a8a98', shirt: '#7a5ab0', pants: '#4a3a5a', skin: '#e8b088', glasses: true },
  obrero: { hair: '#4a3020', cap: '#f0c040', shirt: '#e8782a', pants: '#3a4a8a', shoes: '#5a3418' }
};

const M = {};

/* ---------- PUEBLO ABECEDARIO ---------- */
M.pueblo = map('pueblo', 'Pueblo Abecedario', 30, 30, '.')
  .rect(':', 14, 0, 2, 26).rect(':', 3, 7, 24, 2).rect(':', 3, 15, 24, 2).rect(':', 3, 26, 24, 2)
  .rect('s', 3, 17, 8, 5).rect('~', 4, 18, 6, 3)
  .rect('*', 11, 18, 2, 2).rect('*', 20, 20, 3, 1).rect('*', 8, 4, 2, 1).rect('*', 17, 3, 3, 1)
  .border([14]).gap(28, 14).gap(28, 16).rect(':', 27, 15, 3, 2)
  .building('house', 3, 3, 5, 4, 2, 'casa', 4, 6)
  .building('library', 21, 3, 6, 4, 3, 'biblioteca', 5, 7)
  .building('school', 3, 10, 9, 5, 4, 'colegio', 6, 8)
  .building('shop', 19, 11, 5, 4, 2, 'tienda', 4, 5)
  .obj('tree', 17, 18, { need: '!tc:1' })
  .obj('chest', 27, 4, { need: '!cofre1', act: 'cofre:1' }).obj('chestOpen', 27, 4, { need: 'cofre1', act: 'cofre:1' })
  .obj('chest', 2, 12, { need: '!cofre2', act: 'cofre:2' }).obj('chestOpen', 2, 12, { need: 'cofre2', act: 'cofre:2' })
  .obj('chest', 27, 23, { need: '!cofre3', act: 'cofre:3' }).obj('chestOpen', 27, 23, { need: 'cofre3', act: 'cofre:3' })
  .npc('gGael', 'Gael, el pintor', 5, 2, LOOK.gael, ['…'], { dir: 'down', show: S => S && S.tc >= 2 })
  .npc('gVega', 'Vega, la astrónoma', 24, 2, LOOK.vega, ['…'], { dir: 'down', show: S => S && S.tc >= 2 })
  .npc('gFlora', 'Flora, la jardinera', 20, 21, LOOK.flora, ['…'], { dir: 'left', show: S => S && S.tc >= 2 }).obj('tree', 24, 18)
  /* casa del árbol de Tom: el árbol grande junto al camino, desde que Tom llama (S.tc >= 1) */
  .obj('treehouse', 16, 17, { need: 'tc:1', act: 'casaarbol' }).obj('bush', 11, 21).obj('bush', 12, 21).obj('bush', 2, 5).obj('rock', 26, 13, { act: 'roca' })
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
  /* camino al este (a la Ciudad de Concordia): cortado por un árbol caído hasta acabar la leyenda del Trol */
  .obj('fallen', 27, 15, { need: '!ciudad', act: 'arbol' }).obj('cone', 27, 14, { need: '!ciudad' }).obj('cone', 27, 17, { need: '!ciudad' })
  .npc('guarda', 'Guarda Olmo', 26, 16, LOOK.guarda, ['…'], { dir: 'right', show: S => !cityOpen(S) })
  .npc('guarda2', 'Guarda Olmo', 25, 14, LOOK.guarda, ['…'], { dir: 'down', show: S => cityOpen(S) })
  .npc('alcaldesa', 'Alcaldesa Carmen', 16, 13, LOOK.alcaldesa, ['¡Gracias a ti el pueblo está precioso! Pronto tendré nuevos proyectos.'], { dir: 'left' })
  .npc('lola', 'Lola', 22, 17, LOOK.lola, ['¡Vuelve cuando quieras!'], { show: S => S && S.town.includes('mercado') })
  .trainer('leo', 'Aprendiz Leo', 16, 2, LOOK.nino1, 'left', 3, {
    level: 1, hp: 28, atk: 4,
    intro: ['¡Alto ahí! Nadie sale del pueblo sin demostrar lo que sabe.', '¡Te reto a un duelo de sabiduría con todo lo que hemos aprendido este trimestre!'],
    win: ['¡Vaya! Sabes más de lo que parece.', 'Así empiezan los grandes sabios: ganando el primer duelo. Puedes pasar: el Bosque del Saber está al norte.'],
    after: ['Dicen que en la hierba alta se esconden los Saberones…', '¡Practica con ellos para hacerte más sabi{o}!'] })
  /* aprendices OPCIONALES (no cuentan para la misión): más preguntas de práctica; la mitad de monedas */
  .trainer('pili', 'Lectora Pili', 5, 17, LOOK.pilar, 'right', 3, {
    level: 1, hp: 28, atk: 4, coinsMul: .5, show: S => !!S && S.defeated.includes('leo'),
    intro: ['¡Hola! Leo siempre dice que eres muy list{o}.', '¿Hacemos un duelo de repaso? ¡Es solo por practicar!'],
    win: ['¡Qué bien lo has hecho! Yo también repasaré más.'],
    after: ['Repasar un poquito cada día es el truco de los sabios.'] })
  .npc('vecina', 'Marta', 11, 5, LOOK.vecina, ['¡Buenos días! Hoy hace un día perfecto para aprender algo nuevo.'], { wander: 2 })
  .npc('abuelo', 'Abuelo Tomás', 10, 9, LOOK.abuelo, ['Cuando yo iba al colegio, aprendíamos de todo un poco: letras, cuentas, plantas, mapas…', 'Lo importante es repasar un poquito cada día. ¡Así no se olvida nada!'])
  .npc('nina', 'Sara', 18, 12, LOOK.nina1, ['La biblioteca está a la derecha, con el tejado verde.', '¡La bibliotecaria sabe muchísimas cosas!'], { wander: 2 });
for (const x of [17, 18, 19, 20, 21, 22, 23, 24, 25, 26]) M.pueblo.obj('fence', x, 9);
M.pueblo.warp(14, 0, 'bosque', 10, 34, 'up').warp(15, 0, 'bosque', 11, 34, 'up')
  .warp(29, 15, 'ciudad', 1, 18, 'right').lock('ciudad').warp(29, 16, 'ciudad', 1, 19, 'right').lock('ciudad');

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
M.bosque = map('bosque', 'Bosque del Saber', 24, 36, '.', { enc: { rate: .12 } })
  .rect(':', 10, 28, 2, 8).rect(':', 10, 28, 8, 2).rect(':', 16, 16, 2, 14)
  .rect(':', 6, 14, 12, 2).rect(':', 6, 4, 2, 12).rect(':', 6, 4, 6, 2).rect(':', 10, 0, 2, 6)
  .rect('~', 2, 20, 20, 2).rect('=', 16, 20, 2, 2)
  .rect('s', 2, 19, 14, 1).rect('s', 18, 19, 4, 1).rect('s', 2, 22, 14, 1).rect('s', 18, 22, 4, 1)
  .rect('"', 3, 24, 6, 6).rect('"', 12, 23, 4, 4).rect('"', 9, 8, 8, 5).rect('"', 2, 6, 4, 7)
  .rect('*', 18, 16, 3, 2).rect('*', 2, 31, 3, 2)
  .border([10], [10])
  .obj('tree', 14, 2).obj('tree', 18, 6).obj('tree', 2, 16).obj('tree', 10, 17).obj('tree', 19, 24).obj('tree', 13, 31).obj('tree', 17, 32)
  .obj('rock', 10, 1, { act: 'cueva', need: '!cueva' }).obj('rock', 11, 1, { act: 'cueva', need: '!cueva' })
  .obj('runestone', 17, 3, { need: 'sq:4', act: 'piedras' }).obj('runestone', 19, 3, { need: 'sq:4', act: 'piedras' }).obj('runestone', 18, 5, { need: 'sq:4', act: 'piedras' }).obj('rock', 13, 6).obj('rock', 20, 12).obj('bush', 5, 33).obj('bush', 19, 28)
  .sign(12, 33, ['BOSQUE DEL SABER', '¡Cuidado con la hierba alta!'])
  .sign(12, 3, ['GUARIDA DEL TROL TROCAPALABRAS', '¡Peligro! Solo para quien domine todo lo aprendido.'])
  .trainer('clara', 'Estudiante Clara', 18, 25, LOOK.nina1, 'left', 2, {
    level: 2, hp: 36, atk: 4,
    intro: ['¡Eh, tú! Este puente lo vigilo yo.', 'Si quieres cruzar, tendrás que ganarme.'],
    win: ['¡Qué rapidez! Me has dejado sin palabras…', 'Con esa cabeza, el título de Gran Sabio no te queda tan lejos.'],
    after: ['Al otro lado del río los retos son más difíciles. ¡Ánimo!'] })
  .trainer('bruno', 'Erudito Bruno', 12, 13, LOOK.nino2, 'down', 2, {
    level: 2, hp: 40, atk: 5,
    intro: ['Llevo años estudiando de todo: lengua, mates, naturales, sociales e inglés.', '¿Sabrás tanto como yo?'],
    win: ['Increíble… No se te escapa ni una.', 'Yo llevo años estudiando y tú me superas. ¡Así se llega a Gran Sabio!'],
    after: ['Sigue hacia el norte. La Sabia Elvira te espera.'] })
  .trainer('elvira', 'Sabia Elvira', 8, 11, LOOK.vecina, 'left', 2, {
    level: 3, hp: 48, atk: 6,
    intro: ['Soy la última prueba antes de la guarida del Trol.', 'Muéstrame toda tu sabiduría.'],
    win: ['Lo has conseguido. Tienes lo que hace falta para enfrentarte al Trol Trocapalabras.', 'Un sabio de verdad no solo sabe cosas: sigue aprendiendo siempre. Cuando llegue el momento, estarás preparado.'],
    after: ['La sabiduría no se gana en un día: se gana paso a paso.'] })
  .npc('explora', 'Exploradora Nuria', 18, 23, LOOK.explora, ['Llevo días estudiando a los Saberones.', 'Te ponen a prueba con preguntas de todas las asignaturas. ¡Cuidado!'])
  .trainer('dani', 'Explorador Dani', 6, 22, LOOK.mateo, 'right', 3, {
    level: 2, hp: 38, atk: 5, coinsMul: .5, show: S => !!S && S.defeated.includes('leo'),
    intro: ['¡Ey! Llevo toda la mañana explorando el bosque y me he aprendido muchas cosas.', '¿Competimos a ver quién sabe más?'],
    win: ['¡Impresionante! Voy a seguir explorando… y estudiando.'],
    after: ['Un buen explorador siempre lleva en la mochila algo que repasar.'] })
  .npc('nino2', 'Hugo', 14, 17, LOOK.nino2, ['Me he perdido… ¿El pueblo estaba al sur?'], { wander: 1 })
  .npc('decano', 'Decano Augusto', 13, 30, LOOK.decano, ['Sigue el camino al norte y cruza el puente. Los grandes sabios te esperan.'], { dir: 'up' })
  .npc('guardian', 'Guardián Silvio', 9, 3, LOOK.abuelo, ['Esas rocas tapan la guarida del Trol.', 'Cuando llegue el momento, volverás a por él.']);
/* setos que cierran los lados de los aprendices: sin ellos se les rodeaba por la hierba.
   Clara (fila 25), Bruno (columna 12, deja libre el camino en las filas 13-15) y Elvira (fila 11) */
for (let x = 2; x <= 21; x++) if (x < 16 || x > 18) M.bosque.obj('bush', x, 25);
for (let y = 2; y <= 19; y++) if (y != 3 && (y < 13 || y > 15)) M.bosque.obj('bush', 12, y); // (12,3) es el cartel de la guarida
for (let x = 2; x <= 11; x++) if (x < 6 || x > 8) M.bosque.obj('bush', x, 11);
for (let y = 2; y <= 5; y++) M.bosque.obj('bush', 13, y); // hueco cerrado entre el seto y la tienda del norte
M.bosque
  .obj('tent', 6, 30, { act: 'refugio:bs' }).obj('tent', 14, 4, { act: 'refugio:bn' })
  .obj('chest', 3, 2, { need: '!cofre4', act: 'cofre:4' }).obj('chestOpen', 3, 2, { need: 'cofre4', act: 'cofre:4' })
  .obj('chest', 21, 2, { need: '!cofre5', act: 'cofre:5' }).obj('chestOpen', 21, 2, { need: 'cofre5', act: 'cofre:5' })
  .obj('chest', 21, 24, { need: '!cofre6', act: 'cofre:6' }).obj('chestOpen', 21, 24, { need: 'cofre6', act: 'cofre:6' })
  .obj('chest', 3, 33, { need: '!cofre7', act: 'cofre:7' }).obj('chestOpen', 3, 33, { need: 'cofre7', act: 'cofre:7' })
M.bosque.warp(10, 35, 'pueblo', 14, 1, 'down').warp(11, 35, 'pueblo', 15, 1, 'down')
  .warp(10, 0, 'cueva', 5, 7, 'up').warp(11, 0, 'cueva', 5, 7, 'up'); // la cueva: solo se llega cuando las rocas desaparecen (need '!cueva')

/* ---------- CIUDAD DE CONCORDIA (Sociales, unidad 3: la localidad) ---------- */
M.ciudad = map('ciudad', 'Ciudad de Concordia', 46, 36, '.')
  /* calles y plazas */
  .rect(':', 0, 18, 44, 2).rect(':', 22, 20, 2, 8).rect(':', 16, 25, 6, 1).rect('q', 14, 8, 18, 10).rect('q', 8, 28, 30, 3).rect(':', 22, 31, 2, 2)
  /* Barrio Viejo: callejones estrechos (1 casilla), casas bajas y plaza con monumento */
  .rect(':', 2, 9, 12, 1).rect(':', 2, 13, 12, 1).rect(':', 6, 2, 1, 16).rect('q', 8, 14, 5, 4)
  .rect('*', 2, 3, 3, 2).rect('*', 9, 3, 3, 2)
  /* Barrio Nuevo: bulevar de 4 casillas, bloques altos y un parque */
  .rect(':', 35, 2, 4, 16).rect(':', 32, 8, 3, 3).rect(':', 32, 16, 3, 1).rect(':', 39, 8, 4, 1).rect(':', 39, 17, 4, 1).rect('*', 39, 9, 4, 2)
  .border().gap(0, 16).gap(0, 18)
  /* Barrio Viejo */
  .decor('oldA', 2, 6, 4, 3, 1).decor('oldB', 7, 6, 5, 3, 2).decor('oldB', 2, 10, 4, 3, 2).decor('oldA', 7, 10, 5, 3, 1)
  .obj('monument', 9, 15).obj('lamp', 7, 14).obj('lamp', 12, 14).obj('lamp', 1, 9).obj('lamp', 13, 12)
  .obj('tree', 4, 2).obj('tree', 12, 2).obj('bush', 8, 4).obj('bush', 13, 5).obj('bush', 1, 12)
  .obj('sign', 11, 16, { need: 'cq:10', act: 'clue:1', lines: ['Un cartel de campaña arrancado.'] })
  .obj('sign', 7, 16, { need: 'cq:16', act: 'clue:3', lines: ['Una nota tirada en el suelo.'] })
  .sign(13, 10, ['BARRIO VIEJO', 'Es un barrio antiguo: se construyó hace mucho tiempo.', 'Tiene calles estrechas, casas bajas y monumentos.'])
  /* Plaza del Ayuntamiento */
  .building('town', 18, 2, 10, 6, 4, 'ayto', 7, 9)
  .obj('monument', 19, 12).obj('fountain', 25, 12)
  .obj('lamp', 15, 9).obj('lamp', 30, 9).obj('lamp', 15, 16).obj('lamp', 30, 16)
  .obj('bench', 17, 9).obj('bench', 28, 9).obj('bench', 17, 16).obj('bench', 28, 16)
  .obj('zebra', 22, 18, { w: 2, h: 2 }).obj('traffic', 21, 17).obj('traffic', 24, 20)
  .sign(21, 8, ['AYUNTAMIENTO DE CONCORDIA', 'Aquí trabajan el alcalde y los concejales.'])
  /* Barrio Nuevo */
  .obj('tower', 32, 3, { w: 3, h: 5, door: 1 }).obj('tower', 32, 11, { w: 3, h: 5, door: 1 })
  .obj('tower', 39, 2, { w: 4, h: 6, door: 1 }).obj('tower', 39, 11, { w: 4, h: 6, door: 2 })
  .obj('lamp', 35, 5).obj('lamp', 38, 5).obj('lamp', 35, 13).obj('lamp', 38, 13).obj('bench', 40, 10).obj('lamp', 41, 9)
  .obj('bush', 43, 9).obj('tree', 29, 3)
  .obj('sign', 43, 8, { need: 'cq:14', act: 'clue:2', lines: ['Un contenedor de reciclaje.'] })
  .sign(34, 17, ['BARRIO NUEVO', 'Es un barrio moderno: se construyó hace poco tiempo.', 'Tiene calles anchas y grandes bloques de pisos.'])
  /* Comisaría (junto a la estación): Misión 5 · Alcalde por un día */
  .building('police', 16, 21, 5, 4, 2, 'comisaria', 5, 8)
  .sign(20, 26, ['COMISARÍA DE CONCORDIA', 'Aquí trabaja la policía local: vigila las calles y ayuda a los vecinos.'])
  /* Sur: lo que todavía está cerrado (se abrirá en otros temas) */
  .decor('station', 8, 22, 8, 6, 4, { closed: true }).decor('palace', 30, 22, 10, 6, 5, { closed: true })
  .sign(11, 28, ['ESTACIÓN DE EUROPA', 'Cerrada por obras. Tras las vallas hay mucho movimiento…', 'De aquí saldrán los trenes hacia otras provincias y países.'])
  .sign(34, 28, ['PALACIO DE LA ASAMBLEA', 'Cerrado por reformas. Algo importante se está preparando…'])
  .obj('lamp', 21, 21).obj('lamp', 24, 21).obj('lamp', 21, 26).obj('lamp', 24, 26)
  .obj('tree', 26, 22).obj('tree', 26, 25).obj('bush', 27, 27)
  .obj('fence', 22, 33).obj('fence', 23, 33).obj('cone', 21, 32).obj('cone', 24, 32)
  .sign(21, 31, ['CARRETERA A OTRAS CIUDADES', 'Cerrada por obras. Todavía no se puede pasar.'])
  /* vecinos */
  .npc('guia', 'Guía Lía', 3, 17, LOOK.guia, ['¡Bienvenid{o} a Concordia, {nombre}! Es una ciudad grande, no un pueblo como el tuyo.', 'Al noroeste está el Barrio Viejo, al este el Barrio Nuevo y en el centro, el Ayuntamiento.', 'La estación y el palacio, al sur, están cerrados por ahora.'], { dir: 'down' })
  .npc('testigo', 'Doña Remedios', 21, 14, LOOK.testigo, ['…'], { dir: 'right', show: S => S && S.cq >= 12 && S.cq <= 14 })
  .npc('gruñon', 'Don Cascarrabias', 11, 17, LOOK.gruñon, ['…'], { dir: 'left', show: S => S && S.cq >= 17 && S.cq <= 19 })
  .npc('andra3', 'Andra', 9, 17, LOOK.andra, ['…'], { dir: 'right', show: S => S && S.cq == 18 })
  .npc('policia', 'Policía Gonzalo', 24, 17, LOOK.policia, ['En el paso de cebra, ¡mira siempre a ambos lados!', 'Y si hay semáforo, espera a que se ponga verde para peatones.'], { dir: 'left' })
  .npc('vieja', 'Doña Remedios', 9, 9, LOOK.pilar, ['Yo vivo en el Barrio Viejo desde niña. Aquí las calles son estrechas y las casas, antiguas.', 'En el Barrio Nuevo todo es más grande y más moderno.'], { wander: 1 })
  .npc('nueva', 'Sofía', 36, 10, LOOK.nina1, ['Yo vivo en un bloque de pisos del Barrio Nuevo. ¡Desde mi ventana veo todo el bulevar!', 'Aquí las calles son anchas y hay mucho espacio para pasear.'], { wander: 2 })
  .npc('chico', 'Pablo', 18, 14, LOOK.nino1, ['Me encanta la plaza del Ayuntamiento. ¡Hay fuente, bancos y monumentos!'], { wander: 2 })
  .npc('obrero', 'Obrero Anselmo', 12, 29, LOOK.obrero, ['Estamos arreglando la estación. Cuando acabemos, saldrán trenes a otras provincias y comunidades.', 'Shhh… no puedo decir más. Es un secreto de obra.'], { dir: 'up' });
M.ciudad
  .obj('chest', 3, 32, { need: '!cofre8', act: 'cofre:8' }).obj('chestOpen', 3, 32, { need: 'cofre8', act: 'cofre:8' })
  .obj('chest', 43, 5, { need: '!cofre9', act: 'cofre:9' }).obj('chestOpen', 43, 5, { need: 'cofre9', act: 'cofre:9' })
M.ciudad.trainer('zoe', 'Repartidora Zoe', 40, 21, LOOK.zoe, 'left', 3, {
  level: 5, hp: 68, atk: 8, topic: 'ciudad', coinsMul: .5,
  intro: ['¡Reparto paquetes por toda Concordia y me sé las calles de memoria!', '¿Te animas a un duelo de repaso de la ciudad?'],
  win: ['¡Bien hecho! Tienes cabeza de alcalde.'],
  after: ['Si te pierdes, pregunta a un vecino: ¡siempre ayudan!'] });
M.ciudad.obj('tent', 28, 20, { act: 'refugio:ci' });
M.ciudad.npc('gDora', 'Dora, la cartógrafa', 8, 20, LOOK.dora, ['…'], { dir: 'right' })
M.ciudad.warp(0, 18, 'pueblo', 27, 15, 'left').warp(0, 19, 'pueblo', 27, 16, 'left');

M.ayto = room('ayto', 'Ayuntamiento de Concordia', 16, 12, 'c').rect('r', 5, 4, 6, 5).rect('m', 7, 10, 1, 1)
  .obj('board', 6, 1, { w: 4 })
  .obj('doorc', 1, 1, { col: '#e86a8a', act: 'conc:sociales' }).obj('doorc', 3, 1, { col: '#4ac8a0', act: 'conc:sanidad' }).obj('doorc', 5, 1, { col: '#e8a030', act: 'conc:educacion' })
  .obj('doorc', 10, 1, { col: '#4a8ae8', act: 'conc:movilidad' }).obj('doorc', 12, 1, { col: '#8a6a40', act: 'conc:urbanismo' }).obj('doorc', 14, 1, { col: '#5aa84a', act: 'conc:limpieza' })
  .obj('plant', 1, 4).obj('plant', 14, 4).obj('plant', 1, 9).obj('plant', 14, 9)
  .obj('desk', 3, 7).obj('desk', 4, 7).obj('desk', 11, 7).obj('desk', 12, 7)
  .npc('alcalde', 'Alcalde Rafael', 8, 5, LOOK.alcalde, ['Soy el alcalde de Concordia. El ayuntamiento lo formamos el alcalde y los concejales, y nos eligen los vecinos cada cuatro años.', 'Cada concejalía cuida un servicio de la ciudad. Hoy las seis están cerradas, pero pronto necesitaré a alguien con sabiduría para ayudarme…'], { dir: 'down' })
  .npc('bedel', 'Conserje Marcos', 3, 9, LOOK.fermin, ['Buenos días. Las puertas de los despachos están cerradas por ahora.', 'Lee los carteles de colores: cada uno dice qué servicio municipal hay detrás.'], { wander: 1 })
  .warp(7, 10, 'ciudad', 22, 8, 'down');

/* ---------- COMISARÍA (Misión 5): tres agentes ponen a prueba al aspirante; la inspectora inscribe ---------- */
M.comisaria = room('comisaria', 'Comisaría de Concordia', 12, 10, 'c').rect('m', 5, 8, 1, 1)
  .obj('board', 4, 1, { w: 4 })
  .obj('desk', 2, 3).obj('desk', 3, 3).obj('desk', 7, 3).obj('desk', 8, 3)
  .obj('plant', 1, 5).obj('plant', 10, 3).obj('plant', 1, 8).obj('plant', 10, 8)
  .npc('inspectora', 'Inspectora Marta', 5, 3, LOOK.inspectora, ['Gracias por ayudar a la policía de Concordia.'], { dir: 'down' })
  .npc('andra2', 'Andra', 9, 6, LOOK.andra, ['…'], { dir: 'left', show: S => !!S && S.cq >= 1 && S.cq <= 2 })
  .trainer('pol1', 'Agente Quique', 1, 7, LOOK.poli1, 'right', 9, {
    level: 4, hp: 48, atk: 6, topic: 'ciudad1',
    intro: ['¡Alto! Soy el agente Quique. Para ayudar a la policía hay que saber leer y contar bien.', 'Te pongo a prueba con Lengua y Mates.'],
    win: ['¡Muy bien! Has superado mi prueba.', 'Sigue con mis compañeros: Nuria y Samuel.'],
    after: ['Mi prueba ya la has pasado. ¡Ánimo con las demás!'] })
  .trainer('pol2', 'Agente Nuria', 10, 5, LOOK.poli2, 'left', 9, {
    level: 4, hp: 48, atk: 6, topic: 'ciudad2',
    intro: ['Soy la agente Nuria. En una ciudad llegan visitantes de todo el mundo y hay que cuidar la naturaleza.', 'Mi prueba es de Inglés y Naturales.'],
    win: ['¡Fantástico! Has superado mi prueba.', 'Solo te falta el agente Samuel.'],
    after: ['Mi prueba ya la has pasado. ¡Ánimo con las demás!'] })
  .trainer('pol3', 'Agente Samuel', 1, 4, LOOK.poli3, 'right', 9, {
    level: 4, hp: 48, atk: 6, topic: 'ciudad3',
    intro: ['Soy el agente Samuel. Un buen ayudante conoce su ciudad: las calles, el tráfico y el ayuntamiento.', 'Mi prueba es de Sociales.'],
    win: ['¡Excelente! Conoces bien tu ciudad.', 'Habla ahora con la Inspectora Marta.'],
    after: ['Mi prueba ya la has pasado. ¡Habla con la inspectora!'] })
  .warp(5, 8, 'ciudad', 18, 25, 'down');

/* ---------- CASA ---------- */
M.casa = room('casa', 'Tu casa', 10, 9, 'w').rect('r', 3, 4, 3, 2).rect('m', 4, 7, 1, 1)
  .obj('shelf', 1, 1).obj('winIn', 3, 1).obj('winIn', 6, 1).obj('picture', 8, 1)
  .obj('table', 5, 4, { w: 2, items: true }).obj('bed', 8, 3).obj('plant', 1, 3)
  /* lo que compres en el Mercadillo para tu cuarto */
  .obj('poster', 5, 1, { need: 'poster' }).obj('frameArt', 7, 1, { need: 'cuadro' })
  .obj('globe', 1, 6, { need: 'globo' }).obj('fishtank', 8, 6, { need: 'pecera' }).obj('telescope', 2, 3, { need: 'telescopio' })
  .npc('mama', 'Mamá', 6, 6, LOOK.mama, ['¡Hola, {nombre}! ¿Vienes a descansar un rato?', '¡Listo! Ya has recuperado toda tu energía.'])
  .npc('tom', 'Tom', 3, 6, LOOK.tom, ['Hello again, {nombre}! Nice to see you!', '(Significa: «¡Hola otra vez! ¡Qué bien verte!»)'], { dir: 'right', show: S => S && S.xq >= 1 && !(S.tc >= 1) })
  .warp(4, 7, 'pueblo', 5, 7, 'down');

/* ---------- CASA DEL ÁRBOL (Tom) ---------- */
M.casaarbol = room('casaarbol', 'Casa del árbol', 10, 8, 'w').rect('r', 3, 3, 4, 2).rect('m', 4, 6, 1, 1)
  .obj('shelf', 1, 1).obj('winIn', 3, 1).obj('winIn', 6, 1).obj('picture', 8, 1).obj('plant', 8, 3)
  .obj('lights', 2, 1, { need: 'tLuces' }).obj('tvObj', 4, 2, { need: 'tTele' }).obj('consoleObj', 4, 3, { need: 'tConsola', act: 'consola' })
  .obj('frameArt', 4, 1, { need: 'rCuadro' }).obj('telescope', 7, 3, { need: 'rCatalejo' }).obj('plant', 1, 6, { need: 'rPlanta' }).obj('globe', 8, 6, { need: 'rGlobo' })
  .obj('teddy', 2, 3, { need: 'tOso' }).obj('bunny', 7, 5, { need: 'tConejo' }).obj('pouf', 2, 5, { need: 'tPuf' }).obj('fishtank', 8, 5, { need: 'tPecera' })
  .npc('tom2', 'Tom', 6, 4, LOOK.tom, ['Isn\'t it great, {nombre}? I love our treehouse!', 'Come here whenever you want!'], { dir: 'left' })
  .warp(4, 6, 'pueblo', 15, 18, 'left');

/* ---------- CUEVA DEL TROL (de momento solo la entrada; la misión llegará con el tema de Historia) ---------- */
M.cueva = room('cueva', 'Cueva del Trol', 12, 10, 's').rect('m', 5, 8, 1, 1)
  .obj('doorc', 5, 1, { col: '#6a5a4a', act: 'portonCueva' })
  .sign(2, 4, ['PINTURAS ANTIGUAS', 'Hombres y mujeres cazando, un fuego en el centro y animales enormes. Alguien las pintó hace muchísimo tiempo.'])
  .sign(9, 4, ['PINTURAS ANTIGUAS', 'Manos pintadas en la roca, una al lado de otra: como si cada persona hubiera querido dejar su firma.'])
  .obj('rock', 1, 7).obj('rock', 10, 7).obj('rock', 1, 3).obj('rock', 10, 3)
  .npc('andraCueva', 'Andra', 7, 5, LOOK.andra, ['…'], { dir: 'left', show: S => caveOpen(S) })
  .warp(5, 8, 'bosque', 10, 2, 'down');

/* ---------- COLEGIO ---------- */
M.colegio = room('colegio', 'Colegio Abecedario', 14, 11, 'w')
  .rect('m', 6, 9, 1, 1)
  .obj('board', 5, 1, { w: 4 }).obj('winIn', 2, 1).obj('winIn', 10, 1).obj('shelf', 12, 1)
  .obj('table', 6, 3, { w: 2, items: true }).obj('plant', 1, 3).obj('plant', 12, 3)
  .npc('profe', 'Profe Luna', 9, 3, LOOK.profe, ['Recuerda: la sabiduría se gana paso a paso.', 'Si te atascas, vuelve a hablar conmigo o mira el menú.'])
  .npc('alu1', 'Irene', 5, 6, LOOK.nina1, ['¿Sabías que dividir es repartir en partes iguales? ¡Estoy repasando mates!'], { dir: 'up' })
  .npc('alu2', 'Pablo', 10, 8, LOOK.nino1, ['Yo quiero ser el que más sabe de toda la clase. ¡Estoy repasando todo el trimestre!'], { dir: 'up' })
  .obj('doorc', 11, 1, { col: '#8a4ae8' }).sign(10, 3, ['EL RETO', '¿Cuántos rivales aguantas? Solo para mentes inquietas.'])
  .warp(11, 2, 'reto', 4, 6, 'up').lock('reto')
  .warp(6, 9, 'pueblo', 7, 15, 'down');
for (const [x, y] of [[3, 5], [5, 5], [8, 5], [10, 5], [3, 7], [5, 7], [8, 7], [10, 7]]) M.colegio.obj('desk', x, y);

/* ---------- EL RETO (sala del colegio: duelos seguidos para practicar) ---------- */
M.reto = room('reto', 'El Reto', 10, 8, 'q').rect('m', 4, 6, 1, 1)
  .obj('board', 3, 1, { w: 4 }).obj('plant', 1, 3).obj('plant', 8, 3).obj('plant', 1, 5).obj('plant', 8, 5)
  .npc('reto', 'Presentadora Alba', 5, 3, LOOK.alba, ['…'], { dir: 'down' })
  .warp(4, 6, 'colegio', 11, 3, 'down');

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
  .npc('tendero', 'Don Ernesto', 2, 3, LOOK.tendero, ['¡Hola, {nombre}! Te doy la bienvenida a la Tienda del Saber.', 'Aquí tengo pócimas, conjuros, ataques y equipo para que sepas aún más. ¡Echa un vistazo!'])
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
    'LA HIERBA ALTA: ahí se esconden los Saberones, criaturas que te ponen a prueba con preguntas de todas las asignaturas. Si caminas por ella, ¡pueden saltar sobre ti!',
    'LOS DUELOS: en cada turno te haré una pregunta. Si aciertas, lanzas un Golpe de Sabiduría. Si fallas, el rival te quita energía.',
    'Lo mejor es practicar. ¡Te reto a un duelo de prueba! Y tranquilidad: en este no pierdes energía.'
  ],
  tutorial2: [
    '¡Muy bien! Así se gana un duelo.',
    'LOS APRENDICES: por los caminos hay aprendices y sabios. Si pasas por delante y te ven, ¡te retarán! Y no te dejarán pasar hasta que les ganes.',
    'LA ENERGÍA: si te quedas sin energía, volverás a casa. Tu madre te ayudará a recuperarte.',
    'EXPERIENCIA Y MONEDAS: cada duelo ganado te da experiencia para subir de nivel y monedas para la Tienda del Saber, la del tejado azul.',
    'ATRIBUTOS: cada vez que subas de nivel ganarás un punto de saber para mejorar tu Sabiduría, tu Escudo, tu Concentración o tu Suerte.',
    'TU RANGO: empiezas de Aprendiz de Saberia. Cada vez que subas de nivel tu título mejorará… ¡hasta llegar a Gran Sabio de Saberia!',
    'EL MENÚ: ahí puedes ver tu nivel, tu energía, tus monedas y tu objetivo, abrir la mochila y repartir tus puntos de saber.',
    'Toma, 10 monedas para empezar. Gástalas con cabeza: en la tienda nada es barato.'
  ],
  /* misión 1: el Mapamundi */
  mqGive: [
    'Y ahora, tu primera misión de verdad.',
    'Para recorrer el Reino de Saberia necesitarás un MAPAMUNDI: el mapa de toda la región.',
    'El Decano de la Universidad tiene uno. Hoy está de visita en el Bosque del Saber, junto al camino.',
    'Sal del pueblo por el norte. ¡El aprendiz Leo te espera en la salida! Y luego busca al Decano.'
  ],
  mqCall: ['¡Eh! ¡Espera un momento! ¡Sí, tú!', 'No pases de largo, que creo que me buscas.'],
  mqDecano: [
    '¡Hola! Soy el Decano Augusto, de la Universidad de Saberia.',
    '¿Te envía la Profe Luna? ¿Buscas un Mapamundi? Tengo uno aquí mismo.',
    'Te lo daré encantado… si antes me haces un favor.',
    'Mi hija Andra vive en el Pueblo Abecedario y tengo que darle un recado muy importante. Pero hoy no puedo moverme de aquí: estoy estudiando a los Saberones.',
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
    'Gracias por traérmelo, {nombre}. Oye… tú también quieres ser {el} Gran Sabi{o} de Saberia, ¿verdad?',
    'Pues que lo sepas: yo también voy a ser la persona más sabia del mundo.',
    'Así que desde hoy somos amigos… ¡y rivales! Nos veremos por el camino. ¡Y no pienso ponértelo fácil!',
    '¡Hasta pronto!'
  ],
  mqAlone: ['Andra sale corriendo de casa y te quedas a solas.', 'Ahora tienes una amiga… y una rival. Vuelve al bosque: el Decano te dará el Mapamundi.'],
  mqThanks: [
    '¿Ya se lo has dado? ¡Muchas gracias!',
    'Así que Andra empieza hoy su viaje… Me alegra que tenga a alguien como tú con quien medirse.',
    'Los grandes sabios de Saberia empezaron igual: con un recado, un mapa y muchas ganas de aprender.',
    'Aquí tienes, como te prometí: el Mapamundi de Saberia.'
  ],
  mqGot: ['¡Has conseguido el MAPAMUNDI!', 'Ábrelo desde el menú para ver dónde estás. Cuantos más lugares descubras, más completo estará.'],
  mqReadIntro: ['Abres el recado del Decano.', 'Está escrito en clave: para saber el número de la casa hay que resolver tres cuentas seguidas.'],
  /* Misión 3 · El amigo de intercambio (S.xq) */
  codeNeed: ['De pronto un viento misterioso te empuja hacia atrás: el camino sigue, pero todavía no puedes avanzar.', 'Dicen que hace falta un código, el de tu partida. Pídeselo a tu profe y escríbelo en Menú → «Escribir mi código».'],
  xqRing: [
    'Estás cerca de la guarida del Trol cuando… ¡riiing, riiing! Te suena el móvil.',
    'Es mamá.',
    '«¿{nombre}? ¡Menos mal que te encuentro! Ha llegado un amigo de intercambio, Tom, para pasar unos días con nosotros.»',
    '«El problema es que solo habla inglés y yo no consigo entenderle. ¿Puedes volver a casa un momentito?»',
    '«Seguro que a ti, que sabes tanto, te entiende mejor que a mí. ¡Te espero!»'
  ],
  xqMama: ['¡Ya has llegado! Tom está en el salón. Habla con él, anda: yo solo le entiendo cuando dice «okay».'],
  xqTom: ['Un chico pelirrojo con una mochila enorme te sonríe y te saluda con la mano.', 'Habla otro idioma, pero con calma y con gestos se le entiende bastante.'],
  xqTomEnd: [
    'Tom dice, despacio y con gestos: «In my town they tell a story about a Troll. He steals words and mixes them up. Then nobody understands anybody!»',
    'Es decir: en su pueblo cuentan que un Trol roba las palabras y las mezcla, y entonces nadie entiende a nadie. ¡Justo como el Trol Trocapalabras!',
    'Tom sigue: «Words are bridges between people. You speak Spanish, I speak English… together we have two bridges!»',
    '(«Las palabras son puentes entre las personas. Tú hablas español, yo hablo inglés… ¡juntos tenemos dos puentes!»)',
    'Tom saca de la mochila una bolsa de galletas: «Biscuits for you!». (¡Galletas para ti! Guárdalas: seguro que algún día alguien las agradecerá.)',
    'Has conseguido 2 galletas de Tom. ¡Y has practicado inglés sin darte cuenta!'
  ],
  /* Misión secundaria · La casa del árbol (S.tc): Tom llama y da indicaciones en inglés (la 1.ª vez con traducción) */
  tcRing: ['¡Riiing, riiing! Te suena el móvil otra vez.', 'Es Tom. Habla muy deprisa y muy contento…'],
  tcCall: [
    ['Hello, {nombre}! It\'s Tom!', '(«¡Hola, {nombre}! ¡Soy Tom!»)'],
    ['We built a treehouse! Come and see it!', '(«¡Hemos construido una casa en el árbol! ¡Ven a verla!»)'],
    ['Get a pen and paper. Write down my directions.', '(«Saca papel y bolígrafo. Apunta mis indicaciones.»)'],
    ['Go to the big grey rock in the village.', '(«Ve a la roca grande y gris del pueblo.»)'],
    ['Stand with your back to the rock.', '(«Ponte de espaldas a la roca.»)'],
    ['Walk one step forward.', '(«Camina un paso hacia delante.»)'],
    ['Turn right, ninety degrees.', '(«Gira a la derecha, noventa grados.»)'],
    ['Walk eleven steps forward.', '(«Camina once pasos hacia delante.»)'],
    ['Turn left, ninety degrees.', '(«Gira a la izquierda, noventa grados.»)'],
    ['Walk three steps forward.', '(«Camina tres pasos hacia delante.»)'],
    ['Turn left again, ninety degrees.', '(«Gira otra vez a la izquierda, noventa grados.»)'],
    ['The big tree is in front of you! Press A!', '(«¡El árbol grande está delante de ti! ¡Pulsa A!»)'],
    ['If you forget something, call me again. Bye!', '(«Si se te olvida algo, llámame otra vez. ¡Adiós!»)']
  ],
  retoLock: ['La puerta morada está cerrada con llave.', 'Al otro lado se oyen pasos y voces lejanas… ¿Qué habrá dentro? Aún no es tu momento.'],
  reto: {
    hello: ['¡Bienvenid{o} a EL RETO, {nombre}! Aquí vienen rivales de todo Saberia a medirse contigo.', 'Es un sitio para practicar: no hay premios gordos, pero sí récords y unas monedas cuando consigues hitos nuevos.'],
    best: 'Tu mejor marca: Torneo {a} rivales (racha de {as} aciertos) · Maratón {b} rivales (racha de {bs}).',
    pick: 'Elige cómo quieres jugar.',
    subject: 'Elige de qué quieres que te pregunten.',
    start: ['¡Que empiece el reto!', 'Voy a llamar al primer rival…'],
    intro: ['¡{name} quiere medirse contigo!', 'Rival n.º {n}. ¡Mucha suerte!'],
    next: 'Llevas {n} rival{es} {v}. Tienes {hp} de {max} PS. ¿Sigues?',
    lost: ['Te has quedado sin energía…', 'Has vencido a {n} rival{es}. ¡Buen reto! Vuelve a intentarlo cuando quieras.'],
    stop: ['Te plantas con {n} rival{es} {v}. ¡Gran trabajo!'],
    record: '¡Nuevo récord!',
    hito: ['¡Hito conseguido: {n} rivales! La organización te regala {c} monedas.'],
    bye: ['Vuelve cuando quieras: aquí siempre hay alguien con ganas de competir.']
  },
  tcConsole: ['La consola se enciende con un «¡pi-pi!».', 'Tom: «Let\'s play! Think carefully. (Significa: «¡A jugar! Piensa con calma.»)»'],
  tcConsoleHello: 'Elige un juego. Solo se gana premio la primera vez que lo superas.',
  tcConsolePz: ['Aquí no hay prisa ni castigo.', 'Si fallas, se tacha la respuesta y lo vuelves a intentar.'],
  gift: {
    gGael: { intro: ['¡Hola, {nombre}! Soy Gael, pinto paisajes de Saberia.', 'Dicen que tienes una casa en el árbol… ¡me encantaría decorarla!', 'Pero antes, un duelo de sabiduría: ¡quiero ver cuánto sabes!'], win: ['¡Qué listo eres! Me has ganado.', 'Toma, un cuadro pintado a mano para tu casa del árbol.'], done: ['¿Ya has colgado mi cuadro? Queda genial junto a la tele.'] },
    gVega: { intro: ['Soy Vega, miro las estrellas desde pequeña.', '¿Tienes una casa en el árbol? ¡Allí se ve el cielo de maravilla!', 'Te regalaré mi telescopio… si me ganas en un duelo.'], win: ['¡Impresionante! Tienes cabeza de sabio.', 'Aquí tienes mi telescopio. ¡Mira las estrellas por la ventana!'], done: ['Cuando mires por el telescopio, piensa en mí. ¡Estrellas!'] },
    gFlora: { intro: ['Soy Flora, cuido todas las plantas del pueblo.', 'Me han dicho que hay una casa en el árbol muy bonita.', 'Una planta le iría genial… pero ¡gánamela con un duelo!'], win: ['¡Bravo! Eres más sabio que un búho.', 'Te regalo una planta. Riégala de vez en cuando.'], done: ['¿Cómo va mi planta? Las plantas, como el saber, crecen con cuidado.'] },
    gDora: { intro: ['¡Hola! Soy Dora, la cartógrafa de Concordia.', 'Dibujo mapas de todas partes. ¿Y tú tienes casa en el árbol?', 'Si me ganas en un duelo, te regalo un globo terráqueo.'], win: ['¡Fantástico! Sabes mucho.', 'Toma el globo. Con él puedes viajar con el dedo.'], done: ['El mundo es enorme. ¡Sigue explorando!'] }
  },
  giftMsg: 'Regalo para la casa del árbol: {item}',
  passGive: ['Antes de que te vayas, {nombre}… tengo algo para ti.', '¡Tu Pasaporte Sabiondo! Cuando completes una misión importante, alguien te lo sellará.', 'Lo encontrarás en el menú. ¡A ver cuántos sellos consigues!'],
  stampDecano: ['El Decano Augusto saca un sello y lo estampa en la primera página de tu Pasaporte Sabiondo.', '«Por tu buen trabajo, ¡primer sello! Un paso más hacia Gran Sabio de Saberia.»'],
  stampAlcalde: ['El alcalde Rafael abre tu Pasaporte Sabiondo y estampa el sello de Concordia.', '«Alcalde por un día… ¡y sabio para siempre! Segundo sello. Un sabio de verdad sirve a los demás.»'],
  cofreIntro: ['Un cofre antiguo con un candado enorme.', '¡El candado se mueve! Es un Candadón y quiere un duelo de sabiduría para abrirse.'],
  cofreDone: ['El cofre ya está abierto y vacío. ¡Gracias, Candadón!'],
  cqAndraMsg: ['¡Hola, {nombre}! Soy Andra.', 'Estoy en la entrada de la cueva del Trol… ¡y las paredes tienen dibujos muy antiguos! Animales, manos, soles…', '¿Cómo vivían los que los pintaron? ¡Voy a averiguarlo antes que tú!', 'Ven cuando puedas. ¡Pero que sepas que voy ganando!'],
  tcAsk: ['Tom habla en inglés y no has entendido todo. ¿Quieres que te lo cuente en español?'],
  tcHello: 'Es el gran árbol del pueblo… ¡y ahora tiene una casa entre las ramas! Una escalera de cuerda cuelga del tronco. ¿Quieres subir?',
  tcWelcome: [
    ['Welcome to our treehouse, {nombre}!', '(«¡Bienvenid{o} a nuestra casa del árbol, {nombre}!»)'],
    ['You found it! Great job!', '(«¡La has encontrado! ¡Buen trabajo!»)'],
    ['It is a bit empty now…', '(«Ahora está un poco vacía…»)'],
    ['But we can decorate it together!', '(«¡Pero podemos decorarla juntos!»)']
  ],
  tcWelcomeEnd: ['Has encontrado la casa del árbol de Tom. Podrás volver siempre que quieras: la escalera estará ahí.', 'Misión secundaria cumplida: ¡ya tienes una base de amigos!'],
  tcGoal: 'Tom te ha llamado: apunta sus indicaciones (puedes volver a llamarle desde el móvil) y sigue el camino desde la roca gris del pueblo hasta la casa del árbol.',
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
    'Dicen que la cueva guarda un secreto que solo conoce quien descifra la vieja leyenda del pueblo. ¡Ánimo!'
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
  sqCaveOpen: ['Las rocas siguen cerrando la guarida. Desde dentro llega un eco extraño…', 'Bajo el polvo de la placa, se lee: «Para entender a quien asusta, primero hay que aprender a convivir…».'],
  sqRockPlain: ['Es una roca grande y gris, sola junto al camino.', 'Nada especial… por ahora.'],
  sqRock: ['Esta es la roca gris, la que está sola, a la derecha del pueblo.', 'Apartas la tierra de debajo y encuentras un pergamino enrollado, muy viejo.'],
  sqClue1: [
    '«Primera pista. Dígito 1: el {d}.»',
    '«Cuenta la leyenda que los animales de la hierba alta guardan las palabras que el Trol les robó.»',
    '«Camina por la hierba alta del bosque… y uno de ellos saldrá a tu encuentro. Véncelo con sabiduría.»'
  ],
  sqRockAgain: ['Debajo de la roca ya no queda nada. Todo lo importante está en tu Pergamino de la leyenda.'],
  sqRockOpen: ['La roca gris está abierta y vacía. Ya has descifrado la leyenda: ahora toca esperar a que el camino del este quede libre.'],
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
    'Debajo hay otra frase, más pequeña: «Para entender al Trol, antes hay que aprender a vivir con los demás. Busca la ciudad de Concordia, al este, cuando el camino esté libre.»'
  ],
  /* la Profe Luna lo cuenta EN PERSONA, en el colegio (hay que ir a verla) */
  lunaGoal: 'Has descifrado la leyenda. Ve al colegio y cuéntaselo a la Profe Luna: tiene que explicarte lo que viene ahora.',
  lunaLey: [
    '¡{nombre}! Me han llegado noticias: ¡has descifrado la vieja leyenda del Trol! ¡Qué orgullosa estoy de ti!',
    'La roca gris dice que, para entender al Trol, antes hay que aprender a convivir… y eso se aprende en la ciudad de Concordia, al este del pueblo.',
    'Pero un árbol caído corta el camino y es peligroso. Ya veremos qué se puede hacer… ¡Ten el móvil a mano!',
    'Mientras tanto, hay mucho por descubrir: la casa del árbol de Tom, los cofres con candado, la Tienda del Saber… y dicen que en nuestro cole hay una puerta morada que esconde algo.',
    'Y si te quedas sin energía lejos de casa, busca las tiendas de campaña: apunta tu refugio y volverás allí.',
    'Y recuerda lo que dijo el Abuelo Tomás: a veces, quien asusta es quien más necesita que lo escuchen.',
    'Cada pista, cada duelo y cada cosa que aprendes te acerca a tu sueño, {nombre}: ser el Gran Sabio de Saberia.'
  ],
  lunaWait: ['El camino del este sigue cortado por el árbol caído. Ya veremos qué pasa…', 'Mientras, explora, decora la casa del árbol, abre cofres… ¡y no te olvides de apuntar tu código de partida!', 'Los grandes sabios también saben esperar y repasar.'],
  lunaCity: ['¡Ya puedes visitar la ciudad de Concordia! Cuéntame cómo te va.', 'Allí aprenderás a ser un buen ciudadano, y eso también es sabiduría. ¿Has apuntado tu código de partida?'],
  /* refugios (tiendas de campaña) */
  refugioSet: ['Es una tienda de campaña con una manta calentita.', 'Apuntas el lugar: si te quedas sin energía, volverás aquí en lugar de a casa.', '(Descansar aquí no recupera energía: para eso están la fuente, tu casa o las pócimas.)'],
  refugioYa: ['Es tu refugio. Si te quedas sin energía, volverás aquí.'],
  loseRef: ['Te has quedado sin energía…', 'Unos aldeanos amables te llevan al refugio que apuntaste: «{refugio}».'],
  refugioBack: ['Descansas un buen rato y recuperas toda tu energía. Los grandes sabios se levantan siempre: ¡a seguir!'],
  /* cueva del Trol */
  portonCueva: ['Un portón enorme de piedra, con grabados de personas, fuego y animales.', 'Está cerrado a cal y canto. Haría falta algo más para abrirlo… y todavía no sabes qué.'],
  andraCueva: ['¡{nombre}! ¿Has visto estas pinturas? ¡Son antiquísimas!', 'Dicen que aquí ocurren cosas mágicas y que se viaja en el tiempo. ¡Quiero ver cómo vivían en la antigüedad!', 'El portón del fondo no se abre. Pero lo descubriré antes que tú, ¿eh?', 'Vuelve cuando estés preparado… y entrena, ¡que no me ganarás tan fácilmente! Yo también quiero ser la más sabia.'],
  msgCueva: [
    '¡{nombre}! ¡Se ha abierto la cueva del Trol, al norte del bosque! Han desaparecido las rocas que la tapaban.',
    'Andra ya ha entrado, como era de esperar. Ve con cuidado y recuerda: nada de miedo, solo sabiduría.',
    'Y no olvides que el Trol puede no ser lo que parece…'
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
    'Sales de casa… pero hay algo que no se te va de la cabeza.',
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
    'Ten el móvil a mano: nunca se sabe cuándo habrá novedades.'
  ],
  call: ['¡Hola, cariño! ¿Qué tal vas?', 'Lo siguiente que tienes que hacer es esto: {goal}', '¡Ánimo, que tú puedes!'],
  /* Plumo, la alcaldesa, el mercadillo y la fuente */
  /* el alcalde regala a Plumo al acabar la Misión 5 (aún sin enlazar: la misión está a medias) */
  cqOwl: [
    '{nombre}, has ayudado a que Concordia vote con seguridad. En agradecimiento, el ayuntamiento quiere hacerte un regalo.',
    'El búho es el símbolo de la sabiduría. Este es un búho bebé que se coló una mañana por la ventana del ayuntamiento: se pasa el día mirando los libros.',
    'Creo que quiere aprender, como tú. ¿Lo cuidarías? Se llama Plumo.',
    'Quien ayuda a los demás con lo que sabe… ya va por buen camino para ser Gran Sabio de Saberia.'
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
  /* camino cortado al este y Ciudad de Concordia */
  arbol: ['Un enorme árbol caído cierra el camino hacia el este. Está lleno de ramas rotas y lo han rodeado con una cinta de peligro.', 'Es muy peligroso acercarse. Habla con el guarda.'],
  guarda: [
    '¡Alto ahí, {nombre}! No puedes pasar por aquí.',
    'Anoche, con la tormenta, se cayó este árbol enorme sobre el camino. ¡Podría haberte caído encima!',
    'Está todo cortado y es muy peligroso. Hasta que no se calme la tormenta, nadie pasa.',
    'Dicen en el pueblo que no parará hasta que se resuelva la vieja leyenda del Trol, ¡qué cosas!',
    'Termina lo que tengas pendiente y vuelve a verme. Quién sabe cuándo podremos retirar el árbol…'
  ],
  guardaWait: [
    '¡Hola, {nombre}! Sigo aquí vigilando el árbol caído.',
    'Ya ha pasado la tormenta, pero los leñadores no han venido. Quién sabe cuándo llegarán…',
    'Mientras tanto, ¡explora, practica en la hierba alta y descubre lo que esconde el pueblo!'
  ],
  guardaOpen: [
    '¡Ya hemos retirado el árbol! El camino está libre.',
    'Al este está la Ciudad de Concordia. Allí las calles son largas, hay barrios antiguos y modernos y hasta un ayuntamiento.',
    '¡Disfruta de la visita, {nombre}!'
  ],
  ciudadLock: ['Un enorme árbol caído cierra el camino al este.', 'Es peligroso pasar. Habla con el guarda.'],
  msgCiudad: [
    '{nombre}, ¡buenas noticias! Los leñadores han retirado el árbol que cortaba el camino del este.',
    'Allí está la Ciudad de Concordia, con su ayuntamiento, sus barrios… Es muy distinta de nuestro pueblo.',
    'Ve a verla con calma y observa: fíjate en cómo son las calles, los edificios y los servicios.'
  ],
  /* Misión 5 · Alcalde por un día (S.cq) */
  cqAviso: ['¡Eh, {nombre}! ¡Qué suerte que llegues justo hoy!', 'En Concordia se van a celebrar elecciones para elegir a quienes gobiernan la ciudad.', 'Pero corre un rumor: alguien está intentando amañarlas. ¡No quiere que las elecciones salgan bien!', 'La policía busca ayudantes para vigilar que todo el proceso funcione, y paga monedas a quien colabore.', 'Ve a la comisaría: está al sur de la plaza, junto a la estación. ¡Pregunta por la Inspectora Marta!'],
  cqInsp: ['Soy la Inspectora Marta. Para inscribirte como ayudante tienes que superar las pruebas de mis tres agentes.', 'Están en esta sala: Quique (Lengua y Mates), Nuria (Inglés y Naturales) y Samuel (Sociales).', 'Cuando los hayas superado, vuelve conmigo.'],
  cqInspOk: ['¡Los tres agentes me dicen que eres dign{o} de confianza!', 'Quedas inscrit{o} como ayudante de la policía. Toma 20 monedas: es un adelanto de la recompensa.', 'Ahora ve al ayuntamiento y habla con el alcalde Rafael: necesita ayuda para que las elecciones salgan bien.', 'Y date prisa… la otra aspirante ya se ha inscrito.'],
  cqInsp2: ['Ya estás inscrit{o}, {nombre}. Ve al ayuntamiento y habla con el alcalde Rafael.'],
  cqInsp3: ['Gracias por tu ayuda, {nombre}. ¡La ciudad cuenta contigo!'],
  cqAndra: ['¡{nombre}! ¡Tú por aquí! Me he inscrito antes que tú, ¿eh?', 'Yo también quiero ayudar a que las elecciones salgan bien… ¡y ser la más sabia de Saberia!', 'Pero no te preocupes: somos amig{o}s. ¡Que gane el mejor… o la mejor!'],
  cqAlcalde: ['¡Ah, {nombre}! La Inspectora Marta me ha hablado de ti. ¡Bienvenid{o} al ayuntamiento!', 'Dentro de poco los vecinos de Concordia votarán y elegirán a quienes les gobernarán durante cuatro años.', 'Pero alguien anda enredando para que las elecciones salgan mal. Todavía no sé quién es… ¡pero lo descubriremos!', 'Antes de nada, quiero comprobar que cada concejalía funciona bien: Servicios Sociales, Sanidad, Educación, Movilidad, Urbanismo y Limpieza.', 'Las concejalías están reunidas, gestionando asuntos urgentes, y se abrirán de una en una.', 'La primera, Servicios Sociales, ya está abierta: ve a comprobarla. Cuando termines, se abrirá la siguiente.'],
  cqAlcaldeNext: ['{conc}', 'Las demás siguen reunidas, gestionando asuntos urgentes. Todo a su tiempo.'],
  elecIntro: ['¡Ahí estás, {nombre}! Gracias a ti las concejalías funcionan.', 'Ahora toca lo más importante: las elecciones. Un proceso electoral tiene cuatro fases: la campaña, la votación, el recuento y la formación del gobierno.', 'Y alguien está enredando para que salgan mal… Iremos fase a fase y buscaremos pistas por el camino.', 'Empezamos por la campaña: ayúdame a preparar los carteles de los candidatos.'],
  elecCampanaWin: ['¡Carteles listos! Las mejores campañas explican bien sus propuestas y no tienen faltas.', 'Pero acaban de avisarme: ¡un cartel ha aparecido arrancado en la Plaza Vieja, en el Barrio Viejo! Ve a examinarlo, a ver si hay alguna pista.'],
  elecPista1: ['Un cartel de campaña ha aparecido arrancado en la Plaza Vieja, en el Barrio Viejo.', '¡Ve a examinarlo! Puede que quien lo arrancó haya dejado alguna pista.'],
  cartelHello: ['Es un cartel de campaña roto en mil pedazos. Hay huellas y trocitos por el suelo.', 'Vamos a investigar paso a paso.'],
  cartelWin: ['Has recompuesto el cartel. Detrás hay una nota pegada, con letra pequeña y apretada:', '«VOTAR NO SIRVE PARA NADA. NADIE ME ESCUCHA.»', 'Quien la escribió se siente ignorado… ¡y le gusta mucho quejarse! Cuéntaselo al alcalde.'],
  cartelDone: ['El cartel roto sigue aquí. La nota decía: «Votar no sirve para nada. Nadie me escucha.»'],
  cartelMsg: ['He encontrado una nota detrás de un cartel roto: «Votar no sirve para nada». Ven, que seguimos con la votación.'],
  elecVotacionIntro: ['¡Buen trabajo, {nombre}! «Votar no sirve para nada»… ¡qué cosas! Pues vamos a demostrar que sí sirve.', 'Segunda fase: la votación. Ayúdame a montar la mesa electoral y a dejar claras las normas.'],
  elecVotacionWin: ['¡Mesa lista! Cada persona se identifica, elige su papeleta en la cabina, la mete en un sobre y el sobre en la urna.', 'Y el voto es secreto: nadie tiene por qué saber a quién votas.', 'Una vecina de la plaza, Doña Remedios, dice que vio algo raro esta mañana. Pero solo se lo cuenta a quien demuestre que es muy sabio… ¡Ve a hablar con ella!'],
  elecTestigo: ['Doña Remedios, en la plaza, vio algo raro. Solo habla con quien le gane en un duelo de sabiduría.'],
  testigoIntro: ['¡Ah, eres el ayudante del alcalde! Vi algo esta mañana, sí… pero no se lo cuento a cualquiera.', 'Antes tienes que demostrarme que sabes mucho. ¡Un duelo de sabiduría, jovencit{o}! Y no te lo pondré fácil.'],
  testigoWin: ['¡Vaya, qué list{o} eres! Está bien, te lo cuento.', 'Vi a un hombre refunfuñando junto a las urnas. Llevaba una bolsa llena de papeletas y decía: «¡Total, para qué votar!».', 'Se marchó hacia el Barrio Viejo con la gorra calada… y sus zapatos hacían «clic, clic» al andar.', '¡Cuéntaselo al alcalde!'],
  testigoDone: ['Ya te lo he contado todo, {nombre}. ¡Ve con el alcalde!'],
  elecRecuentoIntro: ['¡Con el testimonio de Doña Remedios ya sabemos algo del saboteador: un hombre gruñón con la gorra calada y zapatos que hacen «clic»!', 'Pero antes, la tercera fase: el recuento. Hay que contar los votos con mucho cuidado. ¡Ayúdame con las cuentas!'],
  elecRecuentoWin: ['¡Recuento terminado! Gana quien tiene más votos: la mitad es más que un cuarto.', 'Pero… faltan papeletas de reserva. ¡Alguien las ha escondido! Doña Remedios las vio en una bolsa. Busca en los contenedores de reciclaje del Barrio Nuevo, al este.'],
  elecPista2: ['Faltan papeletas de reserva. Alguien las ha escondido en una bolsa.', 'Busca en el contenedor de reciclaje del Barrio Nuevo, junto al parque, al este de la ciudad.'],
  bolsaHello: ['Es un contenedor azul, junto al parque. Dentro asoma una bolsa. ¡Las papeletas de reserva!', 'Vamos a ver qué tiene dentro, paso a paso.'],
  bolsaWin: ['¡Aquí están! Las recoges todas con cuidado para devolverlas a la urna.', 'En el fondo de la bolsa hay otra nota: «Si nadie me escucha, ¿para qué voy a dejar que voten los demás?»', 'Y unas huellas de zapatos: clic, clic, clic… Te llevan al Barrio Viejo.'],
  bolsaDone: ['El contenedor azul está vacío. Ya recuperaste las papeletas de reserva.'],
  elecGobIntro: ['¡Bien hecho, {nombre}! Con las papeletas recuperadas, las elecciones pueden terminar bien.', 'Cuarta fase: la formación del gobierno. Los concejales elegidos se reúnen y eligen al alcalde. ¡Ayúdame con las cuentas de la mayoría!'],
  elecGobWin: ['¡Gobierno formado! Para gobernar hace falta la mayoría: más de la mitad de los concejales.', 'Mientras tanto, la policía ha encontrado una nota en el Barrio Viejo, cerca del camino de la izquierda de la Plaza Vieja. ¡Ve a verla! Creo que sabremos quién es.'],
  elecPista3: ['La policía ha dejado una nota en el Barrio Viejo, junto al camino de la izquierda de la Plaza Vieja.', '¡Ve a leerla! Seguro que nos dice quién es el saboteador.'],
  notaHello: ['Es una nota tirada en el suelo, arrugada y con letra apretada. Vamos a descifrarla.'],
  notaWin: ['Ya la has leído entera: «Soy Don Cascarrabias. No pienso votar. Votar no sirve de nada y nadie me escucha.»', '¡Por fin sabes quién es! Vive en este barrio y suele estar en la Plaza Vieja. Ve a hablar con él… sin enfadarte.'],
  notaDone: ['La nota arrugada sigue aquí: «Soy Don Cascarrabias. No pienso votar. Nadie me escucha.»'],
  elecGruñon: ['Don Cascarrabias está en la Plaza Vieja, en el Barrio Viejo.', 'Habla con él: no hace falta pelear, hace falta convencerle.'],
  gruñonIntro: ['¡Mmm! ¿Qué quieres, chaval{a}? ¡Déjame en paz!', '¿Has venido a decirme que vote? ¡Votar no sirve para nada!', '…Anda, di lo que quieras. Pero no creo que me convenzas.'],
  gruñonWin: ['…Vaya. Nadie me había explicado nunca las cosas así de bien.', 'Es verdad que me sentía ignorado y quería llamar la atención. Escondí las papeletas… y rompí los carteles. No debí hacerlo.', 'Votaré, y propondré cosas al ayuntamiento… con respeto. ¡Gracias, {nombre}!'],
  gruñonDone: ['¡Voy a votar el domingo! Y a proponer mejoras para mi calle. ¡Gracias, {nombre}!', 'Por cierto, lo de los zapatos que hacen clic… ¡ya los he cambiado!'],
  andraIntro: ['¡Eh, {nombre}! ¡Lo he visto todo! Has convencido a Don Cascarrabias antes que yo… ¡No me lo puedo creer!', '¡Esto no se queda así! Soy tu amiga, pero también tu rival: ¡yo también voy a ser la Gran Sabia de Saberia! ¡Un duelo de sabiduría ahora mismo!'],
  andraWin: ['¡Auch! Me has ganado… otra vez. Pero la próxima será la mía, ¡te lo prometo!', 'Por cierto, ¿sabes qué me han contado? Que en la cueva del Trol ocurren cosas mágicas… ¡dicen que se puede viajar en el tiempo!', '¡Estoy deseando ver cómo vivían en la antigüedad! Iré yo primero… ¡o quizá nos veamos allí!', '¡Hasta pronto, amigo-rival! ¡Que gane el más sabio!'],
  andraDone: ['¡Te estaré esperando en la cueva del Trol! ¡Y la próxima vez te gano yo!', 'Solo uno puede ser el más sabio del mundo… ¡pero qué divertido es competir contigo!'],
  elecFin: ['¡Gracias a ti, Concordia ha votado con seguridad y sin trampas, {nombre}!', 'La misión de Concordia ha terminado. Cada día estás más cerca de ser {el} Gran Sabi{o} de Saberia. Y dicen que en el bosque, tras las rocas de la cueva, algo se mueve… pero eso es otra historia.', 'Vuelve a verme cuando quieras: ¡el ayuntamiento siempre tiene sitio para quien ayuda a su ciudad!'],
  concClosed: ['Está cerrada: los concejales están reunidos, gestionando asuntos urgentes.', 'Detrás de la puerta se oyen murmullos… Vuelve más tarde.'],
  concDone: ['Ya has comprobado que esta concejalía funciona. ¡Gracias por tu ayuda!'],
  concNo: ['La puerta está cerrada y no se oye nada. Habla primero con el alcalde Rafael.'],
  concPz: 'Comprobando…',
  concDoneMsg: 'Comprobación terminada: ¡todo funciona!',
  concReward: 8,
  concNext: ['Parece que la reunión de {conc} ha terminado. ¡Ve a comprobar cómo funciona!', 'Tengo el presentimiento de que no será la última sorpresa…'],
  /* cada concejalía: quién te atiende, qué hace (intro) y qué dice al terminar (outro) */
  conc: {
    sociales: { who: 'Concejala Alicia', name: 'Servicios Sociales', title: 'CONCEJALÍA DE SERVICIOS SOCIALES', desc: 'Ayuda y atiende a todas las personas que lo necesitan.',
      intro: ['¡Bienvenid{o} a Servicios Sociales, {nombre}! Aquí ayudamos a las personas que lo necesitan: mayores, familias, gente que se ha quedado sin casa…', 'Organizamos el comedor social, el reparto de mantas y la ayuda a domicilio.', 'El alcalde quiere comprobar que todo funciona. ¡Revisa conmigo los repartos!'],
      outro: ['¡Perfecto! Los repartos salen exactos. Ayudar bien también es contar bien.', 'Dile al alcalde que Servicios Sociales funciona.'] },
    sanidad: { who: 'Concejal Mateo', name: 'Sanidad y Consumo', title: 'CONCEJALÍA DE SANIDAD Y CONSUMO', desc: 'Se ocupa de cuidar nuestra salud y de controlar los productos que consumimos.',
      intro: ['Soy Mateo, de Sanidad y Consumo. Cuidamos la salud de la ciudad: centros de salud, campañas de vacunas…', 'Y revisamos que los mercados y las tiendas vendan comida en buen estado.', 'Vamos a comprobar que todo está en orden. ¡Ayúdame con la inspección!'],
      outro: ['¡Inspección superada! Sin salud no hay ciudad que funcione.', 'La concejalía de Sanidad y Consumo está en orden.'] },
    educacion: { who: 'Concejala Rosario', name: 'Educación, Cultura y Deporte', title: 'CONCEJALÍA DE EDUCACIÓN, CULTURA Y DEPORTE', desc: 'Organiza cursos, fiestas y actividades deportivas y culturales.',
      intro: ['¡Hola, {nombre}! Aquí organizamos los cursos, las bibliotecas, las fiestas y el deporte de la ciudad.', 'Hoy toca revisar los carteles del colegio, la biblioteca y el polideportivo. ¿Me echas una mano?'],
      outro: ['¡Todo correcto! Con buenos carteles y buenos deportistas, Concordia aprende y se divierte.', 'Ya puedes ir a la siguiente concejalía.'] },
    movilidad: { who: 'Concejal Ramiro', name: 'Movilidad, Transporte y Seguridad', title: 'CONCEJALÍA DE MOVILIDAD, TRANSPORTE Y SEGURIDAD', desc: 'Organiza el tráfico y el transporte, y garantiza la seguridad en las calles.',
      intro: ['Soy Ramiro. Me encargo del tráfico, de los autobuses y de la seguridad en las calles: semáforos, pasos de cebra, señales…', 'La seguridad vial es cosa de todos: tanto de los conductores como de los peatones.', 'Para comprobar que funciona, demuestra que sabes moverte con seguridad. ¡Las normas están en el semáforo y el paso de cebra de la plaza!'],
      outro: ['¡Muy bien! Conoces las normas: miramos, esperamos el verde y cruzamos sin correr.', 'Cuando salgas a la plaza, fíjate en el semáforo y el paso de cebra: ahora sabes cómo usarlos.'] },
    urbanismo: { who: 'Concejala Irene', name: 'Urbanismo y Conservación', title: 'CONCEJALÍA DE URBANISMO Y CONSERVACIÓN', desc: 'Mantiene los parques, los jardines y el mobiliario urbano.',
      intro: ['Soy Irene, de Urbanismo. Planificamos cómo crece la ciudad y cuidamos las calles, los parques, los bancos y las farolas.', 'Las calles tienen cosas que se ven y otras que van bajo tierra, como las tuberías y los cables.', '¿Revisamos juntos los barrios y el parque?'],
      outro: ['¡Estupendo! Los barrios y el parque están bien cuidados.', 'Solo queda una concejalía. ¡Casi has terminado!'] },
    limpieza: { who: 'Concejal Hugo', name: 'Limpieza', title: 'CONCEJALÍA DE LIMPIEZA', desc: 'Mantiene limpias las calles y recoge las basuras.',
      intro: ['¡Por fin llegas, {nombre}! Soy Hugo, el concejal de Limpieza.', 'Barremos las calles, recogemos la basura y llevamos los contenedores de reciclaje a cada barrio.', 'Última comprobación: los camiones y los contenedores. ¡Vamos!'],
      outro: ['¡Todo limpio y bien repartido! Una ciudad limpia es una ciudad cuidada.', 'Ya has revisado las seis concejalías. Ve a contárselo al alcalde Rafael.'] }
  },
  fuente: ['Bebes agua fresca de la Fuente de las Palabras.', '¡Recuperas toda tu energía!'],
  shopBye: ['¡Gracias por tu visita! Vuelve cuando quieras.'],
  gate: ['¡Eh, espera! La Profe Luna te está buscando.', 'Ve primero al colegio: es el edificio del tejado naranja.'],
  lose: ['Te has quedado sin energía…', 'Hasta los grandes sabios tropiezan. Vuelves a casa para recuperarte.'],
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
  ciudad: [
    ['Una localidad es una división del territorio donde vive una población con identidad propia.', 'Hay dos tipos: las ciudades, que son grandes, y los pueblos, que son pequeños.'],
    ['Un municipio está formado por una o varias localidades, y se gobierna desde un ayuntamiento.'],
    ['En una ciudad las casas son bloques de pisos altos y hay transporte individual y colectivo.', 'En un pueblo las casas son bajas y la gente suele trabajar en el campo, en el mar o en tiendas pequeñas.'],
    ['Un barrio es cada una de las zonas en que se divide una localidad grande.', 'Hay barrios antiguos y barrios modernos.'],
    ['Los barrios antiguos están en el centro: tienen calles estrechas, edificios antiguos y monumentos.', 'Los modernos están en las afueras: calles anchas y grandes bloques de pisos.'],
    ['En las calles hay elementos visibles (farolas, bancos, papeleras, semáforos, buzones) y no visibles (tuberías de gas, cables de electricidad, alcantarillado).'],
    ['La educación vial son normas y hábitos para reducir los accidentes.', 'Según cómo nos movamos, somos peatones (a pie), pasajeros (viajamos sin conducir) o conductores.'],
    ['Para cruzar la calle: busca un paso de cebra, espera a que el semáforo esté verde para peatones, mira a ambos lados y cruza.'],
    ['Las señales de tráfico son de advertencia (avisan de un peligro), de reglamentación (prohíben u obligan) y de indicación (informan).'],
    ['El ayuntamiento lo forman el alcalde o la alcaldesa y los concejales. Los vecinos los eligen cada cuatro años.'],
    ['Las elecciones tienen cuatro fases: campaña electoral, votación, recuento de votos y formación del gobierno.'],
    ['Las concejalías son los departamentos del ayuntamiento: servicios sociales, sanidad y consumo, educación, cultura y deporte, movilidad y seguridad, urbanismo y limpieza.'],
    ['Una provincia es un territorio formado por varios municipios. En España hay 50.', 'Una comunidad autónoma agrupa una o varias provincias: hay 17, y además las ciudades autónomas de Ceuta y Melilla.'],
    ['La Constitución de 1978 es la ley general del Estado español.', 'Las Cortes Generales las forman el Congreso y el Senado.'],
    ['La Comunidad de Madrid tiene una sola provincia (es uniprovincial), 179 municipios y su capital es Madrid.'],
    ['Europa es un continente con 50 países. Veintisiete forman la Unión Europea y comparten normas económicas y políticas.']
  ],
  /* Unidad de la ciudad: teoría de las 5 asignaturas (Lengua u5, Mates u5, Inglés u3, Naturales u3) */
  ciudadLengua: [
    ['El adjetivo es la palabra que acompaña al nombre para decir cómo es: «una ciudad grande», «calles estrechas».', 'Puede acompañar a personas, animales, objetos y lugares.'],
    ['El adjetivo concuerda con el nombre en género y número.', 'Si decimos «las farolas altas», «altas» es femenino y plural, igual que «farolas».'],
    ['Para describir un lugar, di qué es, dónde está y qué elementos hay en él.', 'Para describir un objeto, di su forma, su tamaño y su color.'],
    ['Adjetivos para describir lugares: frondoso, grandioso, hermoso, exuberante, fascinante, montañoso, rocoso, apacible.', '¡Úsalos en vez de repetir «bonito» o «grande»!'],
    ['Los personajes principales son los más importantes: les ocurren los hechos de la historia. Dorothy, por ejemplo.', 'Los secundarios acompañan a los protagonistas: el Espantapájaros, el Hombre de hojalata y el León.'],
    ['Una ficha de personaje recoge su nombre, la obra, la edad, dónde vive, cómo es (pelo, ojos, ropa), su familia y su carácter.'],
    ['Los sinónimos son palabras con significado parecido: tesón y empeño.', 'Los antónimos tienen significado contrario: esfuerzo y desgana.'],
    ['Con h se escriben las palabras que empiezan por hie- y hue-: hierba, hielo, huevo, huella.'],
    ['Todas las formas de los verbos hacer, haber y hablar llevan h: hago, había, hablo.', 'Ojo: la h no suena. Se escribe, pero no se pronuncia.'],
    ['Las palabras con el prefijo des- siguen escribiéndose con h si la palabra base la lleva: des-hielo, des-huesar.']
  ],
  ciudadMates: [
    ['Dividir es repartir una cantidad en partes iguales.', '56 piezas entre 3 amigas: a cada una le tocan 18 y sobran 2.'],
    ['Los nombres de la división: el dividendo es lo que se reparte, el divisor es entre cuántos, el cociente es lo que toca a cada uno y el resto es lo que sobra.'],
    ['6 : 3 = 2 porque 2 × 3 = 6. La división se comprueba con una multiplicación.', 'Y si hay resto: cociente × divisor + resto = dividendo.'],
    ['Una división es exacta cuando el resto es 0, como 6 : 3 = 2.', 'Es inexacta si sobra algo: 17 : 8 = 2 y sobra 1.'],
    ['Truco para dividir: descompón el número. 48 : 4 → 48 = 40 + 8.', '40 : 4 = 10 y 8 : 4 = 2. ¡Así que 48 : 4 = 12!'],
    ['Dividir entre 2 es calcular la mitad, entre 3 un tercio y entre 4 un cuarto.'],
    ['Dividir un número entre 2: si es par, la división es exacta; si es impar, sobra 1.'],
    ['Para 56 : 3: primero reparte las decenas (5 D entre 3 toca a 1 y sobran 2 D). Luego baja las unidades: 26 entre 3 toca a 8 y sobran 2.', 'Resultado: cociente 18 y resto 2.'],
    ['El resto siempre es menor que el divisor. Si te sale mayor, ¡todavía se puede repartir más!']
  ],
  ciudadIngles: [
    ['«Can» sirve para decir lo que sabes o puedes hacer: «I can swim» (sé nadar).', 'Su forma negativa es «can\'t», que significa «cannot».'],
    ['Preguntas con can: «Can she swim?» «Yes, she can.» «Can he speak?» «No, he can\'t.»'],
    ['Pasatiempos en inglés: listen to music (escuchar música), read a book (leer un libro), play chess (jugar al ajedrez), take a photo (hacer una foto).'],
    ['Más pasatiempos: chat to friends (charlar con amigos), watch TV (ver la tele), write a story (escribir un cuento), play a video game (jugar a un videojuego).'],
    ['Tecnología en inglés: computer (ordenador), keyboard (teclado), mouse (ratón), screen (pantalla), tablet, headphones (auriculares), touchscreen (pantalla táctil).'],
    ['Para pedir algo educadamente: «Can I use your tablet, please?» (¿Puedo usar tu tableta?).'],
    ['Si no te acuerdas de algo: «I can\'t remember the password» (no recuerdo la contraseña).', 'Y para preguntar: «What do you want to do?» (¿Qué quieres hacer?).'],
    ['«It\'s important to help your neighbours»: es importante ayudar a tus vecinos. ¡En una ciudad, todos cuentan!']
  ],
  ciudadNat: [
    ['Los animales son seres vivos: se alimentan, se relacionan con el medio y se reproducen.'],
    ['Los vertebrados tienen esqueleto interno con columna vertebral: peces, anfibios, reptiles, aves y mamíferos.', 'Los invertebrados no la tienen: esponjas, medusas, gusanos, moluscos, artrópodos y equinodermos.'],
    ['Según lo que comen, los animales son herbívoros (plantas), carnívoros (otros animales) u omnívoros (de todo).'],
    ['Los animales ovíparos nacen de huevos, como las aves. Los vivíparos se desarrollan dentro de la madre y nacen ya formados, como nosotros.'],
    ['Las personas también somos animales: mamíferos, vivíparos y omnívoros.', 'Nuestras funciones vitales son nutrición, relación y reproducción.'],
    ['La función de relación nos permite captar lo que pasa fuera y reaccionar: los sentidos y el sistema nervioso trabajan juntos.'],
    ['Las etapas de la vida son infancia, adolescencia, madurez y vejez. Y antes de nacer, el bebé crece en la barriga de su madre durante el embarazo.'],
    ['Un ecosistema es el conjunto de los seres vivos y del medio en el que viven y se relacionan.', 'El parque de la ciudad también es un ecosistema.'],
    ['Cuidar los ecosistemas es cosa de todos: reciclar, no tirar basura, ahorrar agua y energía y apagar las luces al salir.']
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
return { FLAGS, cityOpen, caveOpen, REFUGIOS, MAPS: M, LOOK, STORY, TIPS, ENG, PLAYERS, START: { map: 'casa', x: 7, y: 4, dir: 'left' } };
})();
