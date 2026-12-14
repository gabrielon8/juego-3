/* =========================================================
   PREGUNTAS DE LA CIUDAD DE CONCORDIA (Misión 5 · Alcalde por un día).
   Temas de CONTENT.challenge:
     'ciudad1' Lengua + Mates   'ciudad2' Inglés + Naturales   'ciudad3' Sociales   'ciudad' todo
   Cosas fáciles de la unidad (Sociales u3, Lengua u5, Mates u5, Inglés u3, Naturales u3).
   ========================================================= */
(() => {
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.random() * a.length | 0];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const Q = (q, ok, wrong, exp, hint) => {
  const w = [...new Set(wrong.map(String))].filter(x => x != String(ok));
  return { q, ok: String(ok), opts: shuf([String(ok), ...w.slice(0, 3)]), exp, hint: hint || '' };
};
const N = (q, ok, wrong, exp, hint) => {
  const w = [...new Set(wrong.filter(x => x > 0 && x != ok))];
  for (let d = 1; w.length < 3; d++) if (!w.includes(ok + d)) w.push(ok + d);
  return Q(q, ok, w, exp, hint);
};

const LENGUA = [
  Q('En «una ciudad grande», ¿qué palabra es el adjetivo?', 'grande', ['ciudad', 'una', 'en'], 'El adjetivo dice cómo es el nombre: una ciudad grande.', 'Dice cómo es la ciudad.'),
  Q('El adjetivo concuerda con el nombre en…', 'género y número', ['tiempo y persona', 'sílabas y letras', 'color y tamaño'], 'Decimos «farolas altas»: femenino y plural, igual que «farolas».', 'Piensa en masculino/femenino y singular/plural.'),
  Q('¿Cuál es un sinónimo de «alegre»?', 'contento', ['triste', 'enfadado', 'lento'], 'Los sinónimos significan algo parecido.', 'Parecido, no contrario.'),
  Q('¿Cuál es un antónimo de «grande»?', 'pequeño', ['enorme', 'gigante', 'alto'], 'Los antónimos significan lo contrario.', 'Lo contrario de grande.'),
  Q('¿Cómo se escribe bien?', 'huevo', ['uevo', 'güevo', 'huebo'], 'Las palabras que empiezan por hue- llevan h.', 'Hue- lleva h.'),
  Q('¿Cómo se escribe bien?', 'hielo', ['ielo', 'jielo', 'gielo'], 'Las palabras que empiezan por hie- llevan h.', 'Hie- lleva h.'),
  Q('¿Cómo se escribe bien este verbo?', 'hacer', ['acer', 'aser', 'hazer'], 'Todas las formas de hacer, haber y hablar llevan h.', 'Hacer, haber y hablar llevan h.'),
  Q('Los personajes principales son…', 'los más importantes de la historia', ['los que acompañan al protagonista', 'los que solo salen al final', 'los que no hablan'], 'A los personajes principales les ocurren los hechos más importantes.', 'Los protagonistas.'),
  Q('Para describir un lugar decimos qué es, dónde está y…', 'qué elementos hay', ['cuánto cuesta', 'quién lo vio', 'a qué hora cierra'], 'Describir un lugar: qué es, dónde está y qué hay en él.', 'Piensa en lo que se ve allí.')
];
const MATES = [
  () => { const d = R(2, 5), q = R(2, 9), a = d * q; return N(`${a} : ${d} =`, q, [q + 1, q - 1, q + 2], `${d} × ${q} = ${a}, así que ${a} : ${d} = ${q}.`, `¿Qué número multiplicado por ${d} da ${a}?`); },
  () => { const d = R(2, 5), q = R(3, 9), a = d * q; return N(`Reparte ${a} caramelos entre ${d} amigos. ¿Cuántos tocan a cada uno?`, q, [q + 1, q - 1, a - d], `${a} : ${d} = ${q}.`, 'Es una división: repartir en partes iguales.'); },
  Q('En 12 : 3 = 4, ¿cómo se llama el 4?', 'cociente', ['divisor', 'dividendo', 'resto'], 'El cociente es lo que toca a cada uno.', 'Es el resultado.'),
  Q('En 12 : 3 = 4, ¿cómo se llama el 3?', 'divisor', ['cociente', 'dividendo', 'resto'], 'El divisor es entre cuántos repartimos.', 'Es entre cuántos se reparte.'),
  Q('En 12 : 3 = 4, ¿cómo se llama el 12?', 'dividendo', ['cociente', 'divisor', 'resto'], 'El dividendo es lo que se reparte.', 'Es lo que se reparte.'),
  Q('Una división es exacta cuando el resto es…', '0', ['1', '2', '10'], 'Si no sobra nada, la división es exacta.', 'Si no sobra nada…'),
  N('Si repartes 7 galletas entre 2 amigos, ¿cuántas sobran?', 1, [2, 3, 0], '7 : 2 = 3 y sobra 1.', '2 × 3 = 6, y para llegar a 7 falta 1.'),
  N('¿Cuál es la mitad de 18?', 9, [8, 10, 6], 'La mitad es dividir entre 2: 18 : 2 = 9.', 'Divide entre 2.'),
  N('¿Cuánto es un cuarto de 20 caramelos?', 5, [4, 10, 6], 'Un cuarto es dividir entre 4: 20 : 4 = 5.', 'Divide entre 4.')
];
const INGLES = [
  Q('«I can swim» significa…', 'sé nadar', ['quiero nadar', 'no sé nadar', 'me gusta nadar'], 'Can = poder o saber hacer algo.', 'Can = poder.'),
  Q('«She can\'t speak» significa…', 'ella no puede hablar', ['ella puede hablar', 'ella quiere hablar', 'ella habla mucho'], 'Can\'t es la forma negativa de can.', 'Can\'t = no puede.'),
  Q('Can he play chess? — Yes, he ___.', 'can', ['is', 'does', 'has'], 'Se responde con can: Yes, he can.', 'Se responde con el mismo verbo.'),
  Q('«Keyboard» significa…', 'teclado', ['ratón', 'pantalla', 'auriculares'], 'Keyboard = teclado.', 'Para escribir.'),
  Q('«Screen» significa…', 'pantalla', ['teclado', 'ratón', 'tableta'], 'Screen = pantalla.', 'Donde se ve la imagen.'),
  Q('«Listen to music» significa…', 'escuchar música', ['leer un libro', 'jugar al ajedrez', 'ver la tele'], 'Listen = escuchar.', 'Listen = escuchar.'),
  Q('¿Cómo pides educadamente usar una tableta?', 'Can I use your tablet, please?', ['I use tablet now', 'Tablet is mine', 'You can\'t tablet'], 'Se pide con Can I… please?', 'Can I… please?')
];
const NATURALES = [
  Q('¿Cuál de estos animales es vertebrado?', 'el gato', ['la medusa', 'el gusano', 'el caracol'], 'Los vertebrados tienen columna vertebral, como los mamíferos.', 'Tiene huesos y columna.'),
  Q('Los animales que comen solo plantas son…', 'herbívoros', ['carnívoros', 'omnívoros', 'ovíparos'], 'Herbívoros = comen plantas.', 'Herba = hierba.'),
  Q('Los animales que comen carne son…', 'carnívoros', ['herbívoros', 'omnívoros', 'vivíparos'], 'Carnívoros = comen carne.', 'Carne = carnívoro.'),
  Q('Los animales que nacen de huevos son…', 'ovíparos', ['vivíparos', 'herbívoros', 'carnívoros'], 'Ovíparos nacen de huevos, como las aves.', 'Ovo = huevo.'),
  Q('Las funciones vitales son nutrición, relación y…', 'reproducción', ['digestión', 'respiración', 'locomoción'], 'Nutrición, relación y reproducción.', 'Tener crías.'),
  Q('Un ecosistema está formado por seres vivos y…', 'el medio en el que viven', ['solo animales', 'solo plantas', 'las ciudades'], 'Un ecosistema une seres vivos y medio.', 'Los seres vivos y su entorno.'),
  Q('¿Qué hacemos con las botellas de plástico para cuidar la naturaleza?', 'las reciclamos', ['las tiramos al río', 'las quemamos', 'las enterramos'], 'Reciclar ayuda a cuidar los ecosistemas.', 'Al contenedor amarillo.'),
  Q('El ser humano es un animal…', 'mamífero', ['reptil', 'ave', 'pez'], 'Somos mamíferos, vivíparos y omnívoros.', 'Mamamos de pequeños.')
];
const SOCIALES = [
  Q('En un semáforo, el muñeco verde de peatones significa…', 'puedes cruzar', ['debes parar', 'puedes correr', 'está roto'], 'Verde para peatones: se puede cruzar.', 'Verde = adelante.'),
  Q('Antes de cruzar un paso de cebra, hay que…', 'mirar a ambos lados', ['cerrar los ojos', 'salir corriendo', 'tocar el claxon'], 'Miramos siempre a los dos lados.', 'Seguridad primero.'),
  Q('La señal de STOP significa…', 'detenerse del todo', ['ir más rápido', 'aparcar aquí', 'cruce de animales'], 'Con un STOP hay que parar del todo.', 'Stop = parar.'),
  Q('Una ciudad es una localidad…', 'grande', ['muy pequeña', 'sin calles', 'sin casas'], 'Las ciudades son grandes; los pueblos, pequeños.', 'Más grande que un pueblo.'),
  Q('¿Quién dirige el ayuntamiento?', 'el alcalde', ['el policía', 'el maestro', 'el médico'], 'El alcalde y los concejales gobiernan la ciudad.', 'Es la persona que gobierna la ciudad.'),
  Q('En unas elecciones los vecinos…', 'votan para elegir a quienes gobiernan', ['pagan multas', 'construyen casas', 'recogen basura'], 'Votando elegimos a los gobernantes.', 'Votar = elegir.'),
  Q('El Barrio Viejo se caracteriza por tener…', 'calles estrechas y casas antiguas', ['rascacielos', 'autopistas', 'solo parques'], 'Los barrios antiguos tienen calles estrechas.', 'Antiguo = estrecho.'),
  Q('¿Cuál es un elemento visible de la calle?', 'una farola', ['una tubería', 'un cable subterráneo', 'una alcantarilla por dentro'], 'Las farolas se ven; las tuberías, no.', 'Lo que se ve a simple vista.'),
  Q('¿Qué concejalía mantiene limpias las calles?', 'Limpieza', ['Sanidad', 'Educación', 'Movilidad'], 'Limpieza recoge las basuras.', 'Limpiar = limpieza.')
];

const BANKS = { ciudad1: [...LENGUA, ...MATES], ciudad2: [...INGLES, ...NATURALES], ciudad3: SOCIALES, ciudad: [...LENGUA, ...MATES, ...INGLES, ...NATURALES, ...SOCIALES] };
const orig = CONTENT.challenge;
CONTENT.challenge = (topic, level) => {
  const b = BANKS[topic];
  if (!b) return orig(topic, level);
  const e = pick(b), q = typeof e == 'function' ? e() : e;
  return { ...q, opts: shuf(q.opts) };
};
CONTENT.ciudadBanks = BANKS;

/* ---- Misión 5 · las 6 concejalías: pruebas sin castigo (se usan como enigma, ver quests.js) ---- */
const CONC = {
  sociales: () => {
    const d = R(3, 8), q = R(4, 9), T = d * q, d2 = R(4, 6), q2 = R(3, 6), r = R(1, d2 - 1), T2 = d2 * q2 + r;
    return [
      N(`Paso 1 de 3: el comedor social tiene ${T} bocadillos para repartir entre ${d} mesas por igual. ¿Cuántos van en cada mesa? ${T} ÷ ${d} = ?`, q, [q + 1, q - 1, q + 2], `${T} ÷ ${d} = ${q}, porque ${d} × ${q} = ${T}.`, 'Piensa en la tabla del ' + d + '.'),
      N(`Paso 2 de 3: hay ${T2} mantas para ${d2} centros. Se reparten por igual y las que sobran se guardan. ¿Cuántas sobran?`, r, [q2, r + 1, d2, r + 2], `${T2} ÷ ${d2}: cociente ${q2} y resto ${r}. Sobran ${r} (es el resto).`, 'Las que sobran son el resto de la división.'),
      Q('Paso 3 de 3: Servicios Sociales ayuda a quien lo necesita. ¿Cuál es un sinónimo de «ayudar»?', 'apoyar', ['molestar', 'ignorar', 'discutir'], 'Ayudar y apoyar significan algo parecido: son sinónimos.', 'Un sinónimo significa lo mismo.')
    ];
  },
  sanidad: () => [
    Q('Paso 1 de 3: Sanidad cuida de que todos estemos sanos. Las funciones vitales son nutrición, relación y…', 'reproducción', ['comunicación', 'locomoción', 'diversión'], 'Las tres funciones vitales son nutrición, relación y reproducción.', 'Son tres: nutrición, relación y…'),
    Q('Paso 2 de 3: el inspector de Consumo revisa el zoo. ¿Qué come un animal carnívoro?', 'carne', ['plantas', 'solo frutas', 'solo semillas'], 'Los carnívoros comen carne; los herbívoros, plantas; los omnívoros, de todo.', 'Carnívoro empieza como «carne».'),
    Q('Paso 3 de 3: ¿cuál de estos animales es ovíparo, es decir, nace de un huevo?', 'la gallina', ['el perro', 'la vaca', 'el delfín'], 'Los ovíparos nacen de huevos; los vivíparos, de la tripa de su madre.', 'Los ovíparos ponen huevos.')
  ],
  educacion: () => [
    Q('Paso 1 de 3: el cartel del colegio dice «un patio grande y soleado». ¿Qué palabras son adjetivos?', 'grande y soleado', ['patio y grande', 'un y patio', 'colegio y cartel'], 'Los adjetivos dicen cómo es el nombre: el patio es grande y soleado.', 'Dicen cómo es el patio.'),
    Q('Paso 2 de 3: la biblioteca tiene un cartel con una falta. ¿Cómo se escribe bien?', 'hueso', ['ueso', 'hueseo', 'güeso'], 'Las palabras que empiezan por hue- llevan h.', 'Hue- lleva h.'),
    Q('Paso 3 de 3: en el polideportivo te preguntan «Can you swim?». Si sabes nadar, contestas…', 'Yes, I can.', ['Yes, I do.', 'No, I am.', 'Yes, I swim can.'], '«Can you swim?» significa «¿sabes nadar?». Se contesta «Yes, I can».', 'Se responde con can.')
  ],
  movilidad: () => [
    Q('Paso 1 de 5: ¿por dónde debes cruzar la calle con seguridad?', 'por el paso de cebra', ['por donde no hay coches', 'entre dos coches aparcados', 'corriendo por la calzada'], 'El paso de cebra es el lugar pensado para que crucen los peatones.', 'Está pintado con rayas blancas.'),
    Q('Paso 2 de 5: el semáforo de peatones está en rojo y no ves coches. ¿Qué haces?', 'espero en la acera', ['cruzo corriendo', 'cruzo mirando el móvil', 'cruzo si el coche está lejos'], 'Con el muñeco rojo se espera siempre en la acera, aunque no veas coches.', 'Rojo significa parar.'),
    Q('Paso 3 de 5: una señal roja y redonda con la palabra STOP significa…', 'parar del todo antes de pasar', ['pasar más deprisa', 'aparcar aquí', 'zona de juegos'], 'STOP: hay que detenerse por completo y mirar antes de seguir.', 'STOP significa parar.'),
    Q('Paso 4 de 5: un círculo rojo con una raya blanca en medio es una señal de…', 'prohibido el paso', ['paso de cebra', 'aparcamiento', 'zona de juegos'], 'Es la señal de dirección prohibida: no se puede pasar por ahí.', 'Una raya cierra el camino.'),
    Q('Paso 5 de 5: ¿cuál es el orden correcto para cruzar con semáforo?', 'mirar, esperar el muñeco verde y cruzar sin correr', ['cruzar y después mirar', 'esperar el rojo y cruzar corriendo', 'mirar el móvil y cruzar'], 'Primero miramos, esperamos al verde y cruzamos andando, sin correr.', 'Primero se mira y se espera.')
  ],
  urbanismo: () => [
    Q('Paso 1 de 3: ¿qué barrio tiene calles estrechas y casas bajas y antiguas?', 'el Barrio Viejo', ['el Barrio Nuevo', 'la Plaza del Ayuntamiento', 'el polígono'], 'En los barrios antiguos las calles son estrechas; en los nuevos, anchas y con bloques altos.', 'Antiguo = viejo.'),
    Q('Paso 2 de 3: ¿cuál es un elemento NO visible de la calle?', 'las tuberías del agua', ['un banco', 'una farola', 'una papelera'], 'Las tuberías y los cables van bajo tierra: no se ven.', 'Lo que no se ve va bajo el suelo.'),
    Q('Paso 3 de 3: un parque es un ecosistema. ¿Qué es un ecosistema?', 'los seres vivos y el lugar donde viven', ['solo las plantas', 'solo los animales', 'una casa con jardín'], 'Un ecosistema son los seres vivos y el lugar donde viven.', 'Incluye seres vivos y su lugar.')
  ],
  limpieza: () => {
    const d = R(3, 8), q = R(5, 12), T = d * q;
    return [
      Q('Paso 1 de 3: ¿en qué contenedor se tira una botella de plástico?', 'el amarillo', ['el azul', 'el verde', 'el gris'], 'Amarillo: plásticos, latas y briks. Azul: papel. Verde: vidrio.', 'Amarillo es para los envases.'),
      Q('Paso 2 de 3: las tres erres de la vida sostenible son reducir, reutilizar y…', 'reciclar', ['romper', 'repetir', 'regalar'], 'Reducir, reutilizar y reciclar cuidan el planeta.', 'Es lo que hacemos en los contenedores.'),
      N(`Paso 3 de 3: el camión recoge ${T} bolsas en ${d} calles, las mismas en cada una. ¿Cuántas bolsas por calle? ${T} ÷ ${d} = ?`, q, [q + 1, q - 1, q + 2], `${T} ÷ ${d} = ${q}, porque ${d} × ${q} = ${T}.`, 'Piensa en la tabla del ' + d + '.')
    ];
  }
};
CONTENT.conc = id => CONC[id]();

/* ---- Casa del árbol · consola: minijuegos de pensar (4 pruebas cada uno, sin castigo; premio solo la 1.ª vez) ---- */
const pickN = (arr, n) => shuf([...arr]).slice(0, n);
const CONSOLA = {
  series: () => {
    const out = [], mk = [
      () => { const a = R(2, 9), d = R(2, 5), s = [a, a + d, a + 2 * d, a + 3 * d], n = a + 4 * d; return N(`Serie ${s.join(', ')}, ¿?  ¿Qué número sigue?`, n, [n + 1, n - 1, n + d], `Cada número sube ${d}: ${s[3]} + ${d} = ${n}.`, 'Mira cuánto sube de uno a otro.'); },
      () => { const a = R(30, 50), d = R(3, 6), s = [a, a - d, a - 2 * d, a - 3 * d], n = a - 4 * d; return N(`Serie ${s.join(', ')}, ¿?  ¿Qué número sigue?`, n, [n + 1, n - 1, n + d], `Cada número baja ${d}: ${s[3]} − ${d} = ${n}.`, 'Esta serie va hacia atrás.'); },
      () => { const a = R(1, 3), s = [a, a * 2, a * 4, a * 8], n = a * 16; return N(`Serie ${s.join(', ')}, ¿?  ¿Qué número sigue?`, n, [n - a * 4, n + a * 2, s[3] + 4], `Cada número es el doble del anterior: ${s[3]} × 2 = ${n}.`, 'Compara cada número con el anterior: ¿es el doble?'); },
      () => { const d = R(2, 4), a = R(1, 5), s = [a, a + d, a + 2 * d, a + 3 * d, a + 4 * d], n = a + 5 * d; return N(`Serie ${s.join(', ')}, ¿?  ¿Qué número sigue?`, n, [n + 1, n - 1, n + 2], `Cada número sube ${d}: ${s[4]} + ${d} = ${n}.`, 'Mira cuánto sube de uno a otro.'); },
      () => { const a = R(3, 7), b = R(2, 4), s = [a, a + b, a, a + b, a], n = a + b; return N(`Serie ${s.join(', ')}, ¿?  ¿Qué número sigue?`, n, [a, n + 1, n - 1], `Los números se repiten: ${a}, ${n}, ${a}, ${n}… Después de ${a} viene ${n}.`, 'Fíjate: se repiten dos números.'); }
    ];
    return pickN(mk, 4).map(f => f());
  },
  anagramas: () => {
    const W = ['escuela', 'maestro', 'cuaderno', 'pizarra', 'amigos', 'lápiz', 'jirafa', 'mariposa', 'biblioteca', 'estuche', 'mochila', 'estrella'];
    const scr = w => { let s; do { s = shuf([...w]).join(''); } while (s == w); return s; };
    return pickN(W, 4).map(w => Q(`Las letras están revueltas: «${scr(w)}». ¿Qué palabra es?`, w, pickN(W.filter(x => x != w && x.length == w.length || Math.abs(x.length - w.length) < 3), 3), `Ordenadas, las letras forman «${w}».`, `Empieza con la «${w[0]}» y tiene ${w.length} letras.`));
  },
  ingles: () => {
    const V = [['perro', 'dog'], ['gato', 'cat'], ['libro', 'book'], ['manzana', 'apple'], ['escuela', 'school'], ['casa', 'house'], ['mesa', 'table'], ['silla', 'chair'], ['rojo', 'red'], ['azul', 'blue'], ['verde', 'green'], ['amarillo', 'yellow'], ['ordenador', 'computer'], ['nadar', 'swim'], ['correr', 'run'], ['saltar', 'jump']];
    return pickN(V, 4).map(([es, en]) => Q(`How do you say «${es}» in English?`, en, pickN(V.filter(v => v[1] != en).map(v => v[1]), 3), `«${es}» se dice «${en}» en inglés.`, `Empieza por «${en[0]}».`));
  },
  logica: () => {
    const a = R(3, 5), b = R(3, 6), g = R(2, a * b - 2);
    const P = [
      () => Q('Ana es más alta que Luis, y Luis es más alto que Eva. ¿Quién es la más baja?', 'Eva', ['Ana', 'Luis', 'Todos igual'], 'Ana > Luis > Eva. La más baja es Eva.', 'Ordénalos de mayor a menor.'),
      () => N(`Tengo ${a} cajas con ${b} caramelos cada una y regalo ${g}. ¿Cuántos me quedan?`, a * b - g, [a * b, a * b + g, a + b], `${a} × ${b} = ${a * b}; ${a * b} − ${g} = ${a * b - g}.`, 'Primero cuenta todos los caramelos y luego quita los regalados.'),
      () => Q('¿Qué pesa más: un kilo de plumas o un kilo de hierro?', 'Pesan lo mismo', ['El hierro', 'Las plumas', 'No se puede saber'], 'Un kilo es un kilo, sea de lo que sea.', 'Mira bien la cantidad de cada uno.'),
      () => Q('Hoy es lunes. ¿Qué día será dentro de 3 días?', 'jueves', ['martes', 'miércoles', 'viernes'], 'Martes, miércoles, jueves: dentro de 3 días es jueves.', 'Cuenta los días uno a uno desde el lunes.'),
      () => Q('Leo, Pau y Mía llevan gorra roja, azul y verde (cada uno una). Pau lleva la azul. Leo no lleva ni la roja ni la azul. ¿De qué color es la de Mía?', 'roja', ['azul', 'verde', 'amarilla'], 'Pau: azul. Leo: verde (no roja ni azul). A Mía le queda la roja.', 'Empieza por quien no tiene dudas: Pau.'),
      () => Q('Sigue el patrón: ○ △ □ ○ △ □ ○ △ ¿Qué figura va después?', '□', ['○', '△', '◇'], 'El patrón se repite de tres en tres: ○ △ □.', 'Mira qué figura viene tras el △.'),
      () => Q('En una fila, Mía es la 3.ª empezando por delante y también la 3.ª empezando por detrás. ¿Cuántos niños hay en la fila?', '5', ['6', '4', '3'], 'Delante de Mía hay 2, detrás hay 2, y está Mía: 2 + 1 + 2 = 5.', 'Cuenta los que hay delante, los de detrás y a Mía.')
    ];
    return pickN(P, 4).map(f => f());
  }
};
CONTENT.consola = id => CONSOLA[id]();


/* ---- Misión 5 · proceso electoral y pistas del gruñón: enigmas sin castigo (CONTENT.elec) ---- */
const ELEC = {
  campana: () => [
    Q('Paso 1 de 4: la campaña electoral es el tiempo en que los candidatos…', 'explican sus propuestas a los vecinos', ['cuentan los votos', 'abren la urna', 'eligen al alcalde'], 'En la campaña los candidatos cuentan qué harían por la ciudad, para que los vecinos decidan.', 'Es antes de votar.'),
    Q('Paso 2 de 4: el cartel de un candidato debe describir su barrio. ¿Qué frase tiene más adjetivos?', 'Un barrio tranquilo, limpio y verde', ['Un barrio con casas', 'El barrio que está en la ciudad', 'Mi barrio y tu barrio'], 'Tranquilo, limpio y verde dicen cómo es el barrio: son adjetivos.', 'Los adjetivos dicen cómo es algo.'),
    Q('Paso 3 de 4: ¿qué eslogan de campaña está bien escrito?', 'Hagamos una ciudad hermosa', ['Agamos una ciudad hermosa', 'Hagamos una ciudad ermosa', 'Agamos una ciudad ermosa'], 'Hacer y hermosa llevan h.', 'Hacer y hermosa llevan h.'),
    Q('Paso 4 de 4: en un cartel pone «We can vote». ¿Qué significa?', 'Podemos votar', ['No podemos votar', 'Queremos ganar', 'Vamos a la urna'], '«We can vote» significa «podemos votar». Can indica que se puede o se sabe hacer algo.', 'Can significa poder.')
  ],
  pista1: () => {
    const d = R(4, 7), q = R(5, 9), T = d * q;
    return [
      Q('Paso 1 de 3: junto al cartel hay huellas de un animal que nace de la tripa de su madre y toma leche. ¿Cuál puede ser?', 'un perro', ['una gallina', 'un pato', 'una tortuga'], 'Los vivíparos, como el perro, nacen de la tripa de su madre. Los ovíparos nacen de huevos.', 'Vivíparo: no nace de un huevo.'),
      Q('Paso 2 de 3: las huellas llevan a una calle estrecha con casas bajas y antiguas. ¿En qué barrio estás?', 'el Barrio Viejo', ['el Barrio Nuevo', 'la Plaza del Ayuntamiento', 'la estación'], 'Las calles estrechas y las casas bajas son típicas de los barrios antiguos.', 'Antiguo = viejo.'),
      N(`Paso 3 de 3: el cartel roto se ha hecho ${T} trozos. Los repartes en ${d} montones iguales para recomponerlo. ¿Cuántos trozos hay en cada montón? ${T} ÷ ${d} = ?`, q, [q + 1, q - 1, q + 2], `${T} ÷ ${d} = ${q}, porque ${d} × ${q} = ${T}.`, 'Piensa en la tabla del ' + d + '.')
    ];
  },
  recuento: () => {
    const T = 12 * R(5, 10), d = pickN([3, 4, 6]);
    return [
      N(`Paso 1 de 4: hay ${T} papeletas repartidas por igual en ${d} urnas. ¿Cuántas hay en cada urna? ${T} ÷ ${d} = ?`, T / d, [T / d + 1, T / d - 1, T / d + 10], `${T} ÷ ${d} = ${T / d}.`, 'Piensa en la tabla del ' + d + '.'),
      N(`Paso 2 de 4: la candidata Ana ha conseguido un cuarto de las ${T} papeletas. ¿Cuántos votos son? ${T} ÷ 4 = ?`, T / 4, [T / 2, T / 4 + 1, T / 4 - 1], `Un cuarto es dividir entre 4: ${T} ÷ 4 = ${T / 4}.`, 'Un cuarto es dividir entre 4.'),
      N(`Paso 3 de 4: el candidato Beto ha conseguido la mitad de las ${T} papeletas. ¿Cuántos votos son? ${T} ÷ 2 = ?`, T / 2, [T / 4, T / 2 + 1, T / 2 - 1], `La mitad es dividir entre 2: ${T} ÷ 2 = ${T / 2}.`, 'La mitad es dividir entre 2.'),
      Q('Paso 4 de 4: Ana tiene un cuarto, Beto la mitad y Carla el otro cuarto. ¿Quién gana las elecciones?', 'Beto, que tiene la mitad', ['Ana, que tiene un cuarto', 'Carla, que tiene un cuarto', 'Hay empate entre los tres'], 'La mitad es más que un cuarto: gana Beto.', 'Compara: ¿qué es más, la mitad o un cuarto?')
    ];
  },
  pista2: () => {
    const d = pickN([4, 5, 6]), k = R(5, 9), T = d * k;
    return [
      Q('Paso 1 de 3: las papeletas son de papel. ¿En qué contenedor debían ir?', 'el azul', ['el amarillo', 'el verde', 'el gris'], 'Azul: papel y cartón. Amarillo: envases. Verde: vidrio.', 'Azul es para el papel.'),
      Q('Paso 2 de 3: el contenedor está junto al parque, que es un ecosistema. ¿Cuál es un ser vivo del parque?', 'el árbol', ['el banco', 'la farola', 'la papelera'], 'Los seres vivos nacen, crecen y mueren, como los árboles. Los bancos y las farolas no.', 'Un ser vivo crece.'),
      N(`Paso 3 de 3: hay ${T} papeletas en la bolsa y en cada urna caben ${d}. ¿Cuántas urnas se llenan? ${T} ÷ ${d} = ?`, k, [k + 1, k - 1, k + 2], `${T} ÷ ${d} = ${k}, porque ${d} × ${k} = ${T}.`, 'Piensa en la tabla del ' + d + '.')
    ];
  },
  gobierno: () => {
    const n = pickN([17, 19, 21, 23]), m = (n + 1) / 2;
    return [
      Q('Paso 1 de 3: para gobernar hace falta tener la mayoría. ¿Qué es la mayoría?', 'más de la mitad de los concejales', ['la mitad exacta', 'menos de la mitad', 'solo el alcalde'], 'Mayoría: más de la mitad de los concejales.', 'Más de la mitad.'),
      N(`Paso 2 de 3: el ayuntamiento tiene ${n} concejales. ¿Cuántos hacen falta para tener mayoría?`, m, [m - 1, m + 1, m + 3], `La mitad de ${n} es ${(n - 1) / 2} y medio. Más de la mitad son ${m}.`, 'Busca la mitad y suma uno más.'),
      Q('Paso 3 de 3: ¿quién elige al alcalde después de las elecciones?', 'los concejales', ['la policía', 'un sorteo', 'los niños del colegio'], 'Los concejales elegidos por los vecinos eligen al alcalde.', 'Los vecinos eligen a los concejales.')
    ];
  },
  pista3: () => {
    const d = pickN([3, 4, 6]), k = R(6, 11), T = d * k;
    return [
      Q('Paso 1 de 3: la nota está escrita con letra enfadada y dice «I can\'t vote». ¿Qué significa?', 'No puedo votar', ['Puedo votar', 'Quiero votar', 'Voto mucho'], 'Can\'t = no puedo. Quien escribe se siente sin voz.', 'Can\'t = no puedo.'),
      Q('Paso 2 de 3: la nota habla de un vecino «enfadado y solitario». ¿Cuál es un sinónimo de «enfadado»?', 'molesto', ['contento', 'tranquilo', 'amable'], 'Enfadado y molesto significan algo parecido.', 'Sinónimo: parecido.'),
      N(`Paso 3 de 3: la nota dice que vive en el callejón número ${T} ÷ ${d}. ¿Qué número es? ${T} ÷ ${d} = ?`, k, [k + 1, k - 1, k + 2], `${T} ÷ ${d} = ${k}.`, 'Piensa en la tabla del ' + d + '.')
    ];
  },
  gruñon: () => [
    Q('«¡Votar no sirve para nada! Mi voto es uno entre miles.» ¿Qué le respondes?', 'Cada voto suma: si nadie votara, decidirían otros por ti', ['Tienes razón, no sirve', 'Si no votas, te multan', 'Solo votan los más importantes'], 'Cada voto cuenta: las elecciones se deciden sumando los votos de todos.', 'Piensa: ¿qué pasa si nadie vota?'),
    Q('«Nadie me escucha en esta ciudad.» ¿Qué le respondes?', 'Votando eliges a quien te representa, y puedes proponer ideas al ayuntamiento', ['Grita más fuerte', 'No hables con nadie', 'Esconde las papeletas'], 'En democracia podemos elegir y proponer: votar es una forma de ser escuchado.', 'Hay formas respetuosas de ser escuchado.'),
    Q('«¿Y cómo puedo hacerme oír de verdad?» ¿Qué le respondes?', 'Votando y participando con respeto', ['Rompiendo carteles', 'Escondiendo las urnas', 'No yendo nunca a votar'], 'Votar y participar con respeto es la manera de hacerse oír sin molestar a nadie.', 'Sin estropear lo de los demás.')
  ],
  votacion: () => [
    Q('Paso 1 de 4: pueden votar las personas que…', 'son mayores de edad y están en el censo', ['tienen más de 8 años', 'tienen coche', 'viven cerca del ayuntamiento'], 'Para votar hay que ser mayor de edad y estar en el censo electoral.', 'No basta con vivir en la ciudad.'),
    Q('Paso 2 de 4: el voto es secreto. Eso significa que…', 'nadie tiene por qué saber a quién votas', ['solo votan los mayores', 'se vota en voz alta', 'el alcalde cuenta tu voto en casa'], 'El voto secreto protege la libertad de cada persona. Por eso se vota en una cabina.', 'Secreto: no se cuenta.'),
    Q('Paso 3 de 4: ¿dónde se mete el sobre con la papeleta?', 'en la urna', ['en la cabina', 'en el buzón del vecino', 'en el bolsillo del alcalde'], 'El sobre con tu voto se deposita en la urna.', 'Es una caja transparente.'),
    Q('Paso 4 de 4: ¿cuál es el orden correcto para votar?', 'DNI, cabina, sobre y urna', ['urna, cabina, DNI y sobre', 'sobre, DNI, urna y cabina', 'cabina, urna, sobre y DNI'], 'Primero te identificas con el DNI, eliges la papeleta en la cabina, la metes en el sobre y el sobre en la urna.', 'Primero te identificas.')
  ]
};
CONTENT.elec = id => ELEC[id]();

/* banco «ciudadDif»: preguntas más difíciles para el minijefe (testigo). Mezcla con 'ciudad'. */
const DIF = [
  () => { const d = R(4, 9), q = R(6, 12), r = R(1, d - 1), T = d * q + r; return N(`Al dividir ${T} entre ${d}, ¿cuál es el cociente?`, q, [q + 1, q - 1, q + 2], `${T} ÷ ${d}: cociente ${q} y resto ${r}.`, `Busca cuántas veces cabe ${d} en ${T}.`); },
  () => { const d = R(4, 9), q = R(6, 12), r = R(1, d - 1), T = d * q + r; return N(`¿Cuál es el resto de ${T} ÷ ${d}?`, r, [q, r + 1, d, r + 2], `${T} ÷ ${d}: cociente ${q} y resto ${r}, porque ${d} × ${q} + ${r} = ${T}.`, 'El resto es lo que sobra.'); },
  () => { const d = R(3, 7), q = R(12, 19), T = d * q; return N(`Reparto ${T} papeletas en ${d} mesas por igual. ¿Cuántas van en cada mesa?`, q, [q + 1, q - 1, q + 10], `${T} ÷ ${d} = ${q}.`, 'Descompón el número: decenas y unidades.'); },
  Q('En «El parque está muy limpio», ¿qué palabra es el adjetivo?', 'limpio', ['parque', 'está', 'muy'], 'Limpio dice cómo es el parque.', 'Dice cómo es el parque.'),
  Q('¿En qué frase concuerdan bien el nombre y el adjetivo?', 'Las calles estrechas', ['Las calles estrecho', 'Los calles estrechas', 'La calles estrechos'], 'El adjetivo concuerda con el nombre en género y número.', 'Femenino plural.'),
  Q('¿Qué pareja de palabras son antónimos?', 'antiguo – moderno', ['grande – enorme', 'feliz – contento', 'rápido – veloz'], 'Antiguo y moderno significan lo contrario.', 'Antónimos: contrarios.'),
  Q('¿Qué pareja de palabras son sinónimos?', 'enorme – gigante', ['alto – bajo', 'frío – caliente', 'día – noche'], 'Enorme y gigante significan algo parecido.', 'Sinónimos: parecidos.'),
  Q('¿Cómo se escribe bien?', 'deshacer', ['desacer', 'dezhacer', 'deshazer'], 'Los verbos derivados de hacer llevan h: deshacer, rehacer…', 'Viene de hacer.'),
  Q('Completa: She can ___ the guitar.', 'play', ['plays', 'playing', 'to play'], 'Después de can se usa el verbo sin cambiar: can play.', 'Tras can, el verbo no cambia.'),
  Q('«I can\'t use the tablet» significa…', 'No puedo usar la tableta', ['Puedo usar la tableta', 'Quiero una tableta', 'No tengo tableta'], 'Can\'t es la forma negativa de can: no puedo.', 'Can\'t = no puedo.'),
  Q('¿Cuál de estos animales es invertebrado?', 'la araña', ['el gato', 'el pez', 'la rana'], 'Los invertebrados no tienen columna vertebral.', 'Sin esqueleto con columna.'),
  Q('Los animales omnívoros comen…', 'plantas y otros animales', ['solo plantas', 'solo carne', 'solo insectos'], 'Omnívoro: come de todo.', 'Omni = todo.'),
  Q('Los ovíparos y los vivíparos se diferencian en que los ovíparos…', 'nacen de huevos', ['nacen de la tripa', 'no necesitan comida', 'viven solo en el agua'], 'Ovíparos: nacen de huevos. Vivíparos: de la tripa de su madre.', 'Ovo = huevo.'),
  Q('El ayuntamiento está formado por…', 'el alcalde y los concejales', ['solo el alcalde', 'la policía y los bomberos', 'los vecinos del barrio'], 'El alcalde y los concejales gobiernan la ciudad.', 'Alcalde y concejales.'),
  Q('Los concejales se eligen cada…', 'cuatro años', ['un año', 'diez años', 'cada día'], 'En España las elecciones municipales son cada cuatro años.', 'Cuatro años.'),
  Q('Calles anchas, bloques altos y parques nuevos son típicos de un…', 'barrio nuevo', ['barrio antiguo', 'pueblo pequeño', 'puerto'], 'Los barrios nuevos tienen calles anchas y edificios altos.', 'Moderno = nuevo.')
];
BANKS.ciudadDif = DIF;
const origCh = CONTENT.challenge;
CONTENT.challenge = (topic, level) => {
  if (topic != 'ciudadDif') return origCh(topic, level);
  if (Math.random() < .6) { const e = pickN(DIF), q = typeof e == 'function' ? e() : e; return { ...q, opts: shuf(q.opts) }; }
  return origCh('ciudad', level);
};


})();
