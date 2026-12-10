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

})();
