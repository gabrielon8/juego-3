/* =========================================================
   REPASO DEL 3.er TRIMESTRE DE 3.º (Misión 4 · El Sello de Saberia).
   Añade a CONTENT:
     CONTENT.repasoAreas  → las 5 pruebas (Lengua, Mates, Naturales, Sociales, Inglés)
     CONTENT.repaso(area, arte) → 8 preguntas de una prueba; si «arte» es
       'musica' | 'plastica' | 'ef', una de las 8 es una «pregunta sorpresa» de esa
       asignatura (el juego reparte solo 2 de 40 = 5 %, ver quests.js).
   Contenidos: «Contenidos por trimestre y curso, programaciones 26-27» (3.º, 3.er trim.).
   Música, plástica y EF NO figuran en ese documento: sus preguntas son genéricas
   de 3.º y conviene que el profe las revise.
   ========================================================= */
(() => {
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickN = (a, n) => shuf(a).slice(0, n);

/* una pregunta: ok y wrong son textos o números; opts sale mezclado */
const Q = (q, ok, wrong, exp, hint) => {
  const w = [...new Set(wrong.map(String))].filter(x => x != String(ok));
  return { q, ok: String(ok), opts: shuf([String(ok), ...w.slice(0, 3)]), exp, hint: hint || '' };
};
/* numéricas: rellena con ok±k si faltan respuestas falsas */
const N = (q, ok, wrong, exp, hint) => {
  const w = wrong.filter(x => x > 0 && x != ok);
  for (let d = 1; new Set(w).size < 3; d++) { if (ok + d != ok && !w.includes(ok + d)) w.push(ok + d); }
  return Q(q, ok, w, exp, hint);
};

/* saca n preguntas distintas de un banco (cada entrada: objeto o función que lo genera) */
function take(pool, n) {
  const out = [], seen = new Set();
  for (const e of shuf(pool)) {
    const q0 = typeof e == 'function' ? e() : e, q = { ...q0, opts: shuf(q0.opts) }; // copia: el banco no se toca
    if (seen.has(q.q)) continue;
    seen.add(q.q); out.push(q);
    if (out.length == n) break;
  }
  return out;
}

/* ---------- LENGUA ---------- */
const LEN = [
  Q('¿Qué palabra se escribe con j?', 'viaje', ['gente', 'girasol', 'gimnasio'], '«Viaje» se escribe con j; las otras llevan g (ge, gi).', 'Con ge y gi suena como j, pero hay palabras que llevan j: viaje, jinete, jirafa.'),
  Q('¿Cómo se escribe correctamente?', 'girasol', ['jirasol', 'guirasol', 'girazol'], '«Girasol» lleva g: sale de «girar», porque la flor gira siguiendo al sol.', 'Muchas palabras de la familia de «girar» llevan g.'),
  Q('¿Qué palabra lleva diéresis?', 'pingüino', ['guitarra', 'guerra', 'guante'], 'En «pingüino» la u suena, y por eso lleva diéresis (¨): pin-güi-no.', 'La diéresis solo se pone en gue y gui cuando la u se pronuncia.'),
  Q('¿Cuál está bien escrita?', 'cigüeña', ['ciguena', 'cigueña', 'sigüeña'], 'Cigüeña: la u suena, así que lleva diéresis.', 'Si la u suena en gue o gui, lleva diéresis (¨).'),
  Q('«Mañana jugaré en el parque.» ¿En qué tiempo está el verbo?', 'futuro', ['presente', 'pasado', 'imperativo'], '«Jugaré» habla de algo que pasará más tarde: futuro.', '«Mañana» indica algo que todavía no ha pasado.'),
  Q('«Ayer comí lentejas.» ¿En qué tiempo está el verbo?', 'pasado', ['presente', 'futuro', 'infinitivo'], '«Comí» es algo que ya ocurrió: pasado.', '«Ayer» indica que ya ha pasado.'),
  Q('«Ahora leo un cuento.» ¿En qué tiempo está el verbo?', 'presente', ['pasado', 'futuro', 'infinitivo'], '«Leo» pasa ahora mismo: presente.', '«Ahora» indica que está pasando.'),
  Q('En «Los niños juegan en el patio», ¿cuál es el sujeto?', 'Los niños', ['juegan en el patio', 'en el patio', 'juegan'], 'El sujeto es quien hace la acción: «Los niños».', 'Pregunta: ¿quién juega? El sujeto responde a «¿quién?».'),
  Q('En «Mi gata duerme en el sofá», ¿cuál es el predicado?', 'duerme en el sofá', ['Mi gata', 'en el sofá', 'Mi gata duerme'], 'El predicado dice lo que hace el sujeto: «duerme en el sofá».', 'El predicado es lo que se dice del sujeto e incluye el verbo.'),
  Q('«¿Qué hora es?» es una oración…', 'interrogativa', ['exclamativa', 'afirmativa', 'negativa'], 'Pregunta algo y va entre signos de interrogación: interrogativa.', 'Las que preguntan llevan ¿ ?'),
  Q('«¡Qué bonito día!» es una oración…', 'exclamativa', ['interrogativa', 'afirmativa', 'negativa'], 'Expresa una emoción y lleva ¡ !: exclamativa.', 'Las que expresan sorpresa o emoción llevan ¡ !'),
  Q('«Hoy no tengo deberes.» es una oración…', 'negativa', ['afirmativa', 'interrogativa', 'exclamativa'], 'Dice que algo no ocurre: negativa.', 'Busca la palabra «no».'),
  Q('¿Qué palabra pertenece a la familia de «pan»?', 'panadero', ['pantalla', 'pato', 'pantera'], 'Panadero, panadería y panecillo comparten la raíz «pan».', 'Las palabras de una familia comparten raíz y significado: no basta con que empiecen igual.'),
  Q('¿Qué palabra pertenece a la familia de «mar»?', 'marinero', ['martes', 'mapa', 'maleta'], 'Marinero, marino y marítimo vienen de «mar».', 'Busca la que tenga relación con el mar.'),
  Q('¿Qué palabra NO es una fruta?', 'zanahoria', ['pera', 'manzana', 'fresa'], 'La zanahoria es una verdura: no está en el campo semántico de las frutas.', 'El campo semántico agrupa palabras de un mismo tema.'),
  Q('¿Cuál es el plural de «lápiz»?', 'lápices', ['lápizes', 'lápizs', 'lápiz'], 'Las palabras acabadas en -z cambian la z por c y añaden -es: lápices.', 'En plural, la z se convierte en c: pez → peces.'),
  Q('¿Cuál es el plural de «ciudad»?', 'ciudades', ['ciudads', 'ciudadas', 'ciudadis'], 'Las palabras acabadas en consonante añaden -es: ciudades.', 'Si acaban en consonante, se añade -es.'),
  Q('¿Cómo se escribe correctamente?', 'ayuda', ['aiuda', 'alluda', 'ahuda'], '«Ayuda» se escribe con y.', 'Fíjate en la familia de palabras: ayudar, ayudante.'),
  Q('¿Cómo se escribe correctamente?', 'lluvia', ['yuvia', 'luvia', 'llubia'], '«Lluvia» se escribe con ll.', 'Piensa en: llover, lluvioso.'),
  Q('Completa con bl o br: «___anco» (el color de la nieve).', 'bl', ['br', 'rb', 'lb'], 'Blanco se escribe con bl.', 'La nieve es blanca: bl-an-co.'),
  Q('Completa con bl o br: «___azo» (parte del cuerpo).', 'br', ['bl', 'rb', 'lb'], 'Brazo se escribe con br.', 'Con los brazos abrazas.'),
  Q('Un neologismo es…', 'una palabra nueva que entra en la lengua', ['una palabra muy antigua', 'una palabra que no existe', 'una palabra que rima'], 'Neo significa «nuevo»: un neologismo es una palabra nueva.', 'Neo = nuevo.'),
  Q('Una palabra que viene de otro idioma, como «wifi» o «pizza», se llama…', 'extranjerismo', ['neologismo', 'sinónimo', 'verbo'], 'Los extranjerismos son palabras tomadas de otras lenguas.', 'Extranjero = de fuera.'),
  Q('¿Cómo se llaman las líneas de un poema?', 'versos', ['párrafos', 'capítulos', 'actos'], 'Cada línea es un verso; varios versos forman una estrofa.', 'Un texto poético se escribe en líneas cortas.'),
  Q('¿Qué palabra rima con «corazón»?', 'canción', ['camino', 'casa', 'color'], 'Corazón y canción terminan igual: -ón.', 'Riman cuando suenan igual desde la última vocal con acento.'),
  Q('En un texto teatral, las indicaciones del autor entre paréntesis se llaman…', 'acotaciones', ['estrofas', 'versos', 'párrafos'], 'Las acotaciones dicen cómo se mueven y qué sienten los personajes.', 'No las dicen los actores en voz alta.'),
  Q('Un texto teatral está escrito para…', 'ser representado por actores', ['cantarse con música', 'medir distancias', 'explicar una receta'], 'El teatro se escribe para representarlo ante el público.', 'Piensa en una función en el escenario.'),
  Q('Además del castellano, ¿qué lengua se habla en Cataluña?', 'catalán', ['portugués', 'francés', 'italiano'], 'En Cataluña se habla castellano y catalán.', 'España tiene varias lenguas: gallego, euskera, catalán…'),
  Q('¿En qué comunidad se habla gallego?', 'Galicia', ['Andalucía', 'Aragón', 'Madrid'], 'El gallego es lengua propia de Galicia.', 'Su nombre ya lo dice.'),
  Q('«Tener un hambre de lobo» significa…', 'tener muchísima hambre', ['comer carne', 'ser un lobo', 'no tener hambre'], 'Es una frase hecha: quiere decir mucha hambre.', 'Las frases hechas no se entienden palabra por palabra.'),
  Q('«Estar en las nubes» significa…', 'estar distraído', ['estar volando', 'tener frío', 'estar contento'], 'Frase hecha: no te enteras de lo que pasa a tu alrededor.', 'Las frases hechas tienen un significado distinto del literal.'),
  Q('Un texto informativo sirve para…', 'dar datos sobre un tema', ['contar un chiste', 'hacer rimar palabras', 'representar una obra'], 'Los textos informativos explican datos: noticias, enciclopedias…', 'Informar = dar información.'),
  Q('En un debate, cuando habla un compañero tú…', 'escuchas y esperas tu turno', ['hablas a la vez', 'te vas', 'gritas más fuerte'], 'Debatir bien es respetar el turno de palabra.', 'Piensa en cómo te gusta que te escuchen.')
];

/* ---------- MATEMÁTICAS ---------- */
const sides = (a, b, c) => `${a} cm, ${b} cm y ${c} cm`;
const MAT = [
  () => { const n = R(2, 9); return N(`¿Cuántos centímetros son ${n} metros?`, n * 100, [n * 10, n * 1000, n + 100], `1 m = 100 cm, así que ${n} m = ${n * 100} cm.`, 'Un metro tiene 100 centímetros.'); },
  () => { const n = R(2, 9); return N(`¿Cuántos metros son ${n} kilómetros?`, n * 1000, [n * 100, n * 10, n * 10000], `1 km = 1000 m, así que ${n} km = ${n * 1000} m.`, 'Un kilómetro tiene 1000 metros.'); },
  () => { const n = R(2, 9); return N(`¿Cuántos gramos son ${n} kilogramos?`, n * 1000, [n * 100, n * 10, n * 10000], `1 kg = 1000 g, así que ${n} kg = ${n * 1000} g.`, 'Un kilo tiene 1000 gramos.'); },
  () => { const n = R(2, 9); return N(`¿Cuántos mililitros hay en ${n} litros?`, n * 1000, [n * 100, n * 10, n * 10000], `1 l = 1000 ml, así que ${n} l = ${n * 1000} ml.`, 'Un litro tiene 1000 mililitros.'); },
  () => { const n = R(2, 9); return N(`¿Cuántos centímetros son ${n} decímetros?`, n * 10, [n * 100, n, n + 10], `1 dm = 10 cm, así que ${n} dm = ${n * 10} cm.`, 'Un decímetro tiene 10 centímetros.'); },
  () => { const a = R(3, 9), b = R(a + 1, 12); return N(`Un rectángulo mide ${a} cm de ancho y ${b} cm de largo. ¿Cuánto mide su perímetro?`, 2 * (a + b), [a + b, a * b, 2 * a + b], `Perímetro = ${a} + ${b} + ${a} + ${b} = ${2 * (a + b)} cm.`, 'El perímetro es lo que mide el contorno: suma todos los lados.'); },
  () => { const l = R(3, 12); return N(`Un cuadrado tiene lados de ${l} cm. ¿Cuánto mide su perímetro?`, 4 * l, [2 * l, l * l, l + 4], `Un cuadrado tiene 4 lados iguales: 4 × ${l} = ${4 * l} cm.`, 'Suma sus 4 lados iguales (o multiplica por 4).'); },
  () => { const a = R(3, 9), b = R(3, 9), c = R(3, 9), s = a + b + c; return N(`Un triángulo tiene lados de ${sides(a, b, c)}. ¿Cuánto mide su perímetro?`, s, [a + b, s + 2, s - 1, a * b], `${a} + ${b} + ${c} = ${s} cm.`, 'Suma los tres lados.'); },
  () => { const r = R(3, 15); return N(`El radio de una circunferencia mide ${r} cm. ¿Cuánto mide su diámetro?`, 2 * r, [r, r + 2, r * r], `El diámetro es el doble del radio: 2 × ${r} = ${2 * r} cm.`, 'El diámetro cruza el círculo por el centro: mide dos radios.'); },
  Q('¿Qué unidad usarías para medir la distancia entre dos pueblos?', 'kilómetros', ['centímetros', 'gramos', 'litros'], 'Las distancias largas se miden en kilómetros.', 'Piensa en carreteras.'),
  Q('¿Qué unidad usarías para medir el largo de tu goma de borrar?', 'centímetros', ['kilómetros', 'kilogramos', 'litros'], 'Para cosas pequeñas usamos centímetros.', 'Es un objeto muy pequeño.'),
  Q('¿Qué unidad usarías para medir cuánta leche cabe en una jarra?', 'litros', ['metros', 'kilogramos', 'grados'], 'La capacidad se mide en litros.', 'Capacidad = lo que cabe en un recipiente.'),
  Q('¿Qué unidad usarías para pesar un saco de patatas?', 'kilogramos', ['litros', 'metros', 'centímetros'], 'La masa (el peso) se mide en gramos y kilogramos.', 'Es lo que marca la balanza.'),
  Q('Dos rectas que nunca se cortan se llaman…', 'paralelas', ['secantes', 'curvas', 'verticales'], 'Las paralelas van siempre a la misma distancia, como las vías del tren.', 'Piensa en las vías del tren.'),
  Q('Dos rectas que se cortan en un punto se llaman…', 'secantes', ['paralelas', 'curvas', 'horizontales'], 'Las secantes se cruzan en un punto.', 'Se cortan, se cruzan.'),
  Q('Un ángulo de 90° se llama…', 'recto', ['agudo', 'obtuso', 'llano'], 'El ángulo recto mide 90°, como la esquina de un libro.', 'Es la esquina de un folio.'),
  Q('Un ángulo de 45° es…', 'agudo', ['recto', 'obtuso', 'llano'], 'Los ángulos menores de 90° son agudos.', 'Es más pequeño que el de la esquina de un folio.'),
  Q('Un ángulo de 120° es…', 'obtuso', ['recto', 'agudo', 'llano'], 'Los ángulos mayores de 90° (y menores de 180°) son obtusos.', 'Es más abierto que el de la esquina de un folio.'),
  Q('¿Con qué instrumento se miden los ángulos?', 'transportador', ['regla', 'balanza', 'reloj'], 'El transportador mide ángulos en grados.', 'Es un semicírculo con números.'),
  Q('Si miras al norte, el este queda a tu…', 'derecha', ['izquierda', 'espalda', 'frente'], 'Mirando al norte: el este a la derecha, el oeste a la izquierda y el sur detrás.', 'En un mapa, el este está a la derecha.'),
  Q('¿Cuántos lados tiene un hexágono?', '6', ['5', '7', '8'], 'Hexa- significa seis: seis lados.', 'Hexa = 6.'),
  Q('¿Cuántos lados tiene un pentágono?', '5', ['4', '6', '8'], 'Penta- significa cinco: cinco lados.', 'Penta = 5.'),
  Q('¿Qué cuadrilátero tiene sus cuatro lados iguales y cuatro ángulos rectos?', 'el cuadrado', ['el rectángulo', 'el rombo', 'el trapecio'], 'El cuadrado tiene los cuatro lados iguales y los cuatro ángulos rectos.', 'El rectángulo tiene los lados iguales de dos en dos.'),
  Q('Un triángulo con los tres lados iguales es…', 'equilátero', ['isósceles', 'escaleno', 'rectángulo'], 'Equi- significa «igual»: tres lados iguales.', 'Equi = igual.'),
  Q('Un triángulo con los tres lados distintos es…', 'escaleno', ['equilátero', 'isósceles', 'cuadrado'], 'Escaleno: ningún lado es igual a otro.', 'Si todos son distintos…'),
  Q('La medida que va del pulgar al meñique con la mano abierta se llama…', 'palmo', ['codo', 'paso', 'dedo'], 'Un palmo es una medida del cuerpo que se usaba antes de tener reglas.', 'Se mide con la mano abierta.'),
  Q('El círculo es la superficie; la línea que lo rodea se llama…', 'circunferencia', ['diámetro', 'radio', 'perímetro cuadrado'], 'La circunferencia es la línea curva; el círculo es lo que hay dentro.', 'Es la línea, no el relleno.')
];

/* ---------- CIENCIAS NATURALES ---------- */
const NAT = [
  Q('Un cubito de hielo se derrite. Este cambio de estado se llama…', 'fusión', ['evaporación', 'solidificación', 'condensación'], 'Pasar de sólido a líquido es fusión.', 'Sólido → líquido.'),
  Q('Metes agua líquida en el congelador y se hace hielo. Este cambio se llama…', 'solidificación', ['fusión', 'evaporación', 'condensación'], 'Pasar de líquido a sólido es solidificación.', 'Líquido → sólido.'),
  Q('El agua de una olla hierve y se convierte en vapor. Este cambio se llama…', 'evaporación', ['fusión', 'solidificación', 'condensación'], 'Pasar de líquido a gas es evaporación.', 'Líquido → gas.'),
  Q('El vapor del baño toca un espejo frío y se forman gotas. Este cambio se llama…', 'condensación', ['fusión', 'evaporación', 'solidificación'], 'Pasar de gas a líquido es condensación.', 'Gas → líquido.'),
  Q('Quemar un papel es un cambio…', 'químico', ['físico', 'de estado', 'de forma'], 'Al quemarse, el papel se convierte en otra materia y no se puede volver atrás: cambio químico.', 'Si aparece una sustancia nueva, es químico.'),
  Q('Romper un folio en trocitos es un cambio…', 'físico', ['químico', 'de color', 'de energía'], 'Sigue siendo papel: solo cambia su forma. Es un cambio físico.', 'Si la materia sigue siendo la misma, es físico.'),
  Q('La masa de un objeto se mide en…', 'kilogramos', ['litros', 'metros', 'grados'], 'La masa se mide con una balanza, en gramos y kilogramos.', 'Se mide con la balanza.'),
  Q('El volumen de un cuerpo es…', 'el espacio que ocupa', ['lo que pesa', 'su color', 'su temperatura'], 'El volumen es el espacio que ocupa un cuerpo.', 'No es el peso.'),
  Q('¿Qué material es buen conductor de la electricidad?', 'el cobre', ['la madera', 'el plástico', 'la goma'], 'Los metales, como el cobre, dejan pasar la electricidad. Por eso los cables llevan cobre.', 'Los cables son de metal por dentro.'),
  Q('Un material que deja pasar la luz y por el que se ve con claridad es…', 'transparente', ['opaco', 'rugoso', 'elástico'], 'Como el cristal de una ventana: transparente.', 'Trans-parente: se ve a través.'),
  Q('¿Cuál es una fuente de energía renovable?', 'el viento', ['el carbón', 'el petróleo', 'el gas natural'], 'El viento no se agota: es renovable. El carbón y el petróleo sí se acaban.', 'Renovable = no se acaba.'),
  Q('El carbón y el petróleo son fuentes de energía…', 'no renovables', ['renovables', 'infinitas', 'solares'], 'Tardaron millones de años en formarse y se pueden agotar.', 'Se acaban cuando las usamos.'),
  Q('El Sol nos da energía…', 'solar', ['eólica', 'hidráulica', 'nuclear'], 'La energía que llega del Sol es la energía solar.', 'Sol → solar.'),
  Q('Un balancín del parque (subibaja) es una…', 'palanca', ['polea', 'rueda', 'rampa'], 'Un balancín se apoya en un punto y sube un lado mientras baja el otro: es una palanca.', 'Se apoya en un punto central.'),
  Q('Para subir un cubo de agua de un pozo se usa una…', 'polea', ['palanca', 'tijera', 'balanza'], 'La polea es una rueda con una cuerda que ayuda a subir cargas.', 'Es una rueda con una cuerda.'),
  Q('Una rampa para subir una carretilla es una máquina simple llamada…', 'plano inclinado', ['palanca', 'polea', 'tornillo'], 'La rampa o plano inclinado ayuda a subir cargas con menos esfuerzo.', 'Es una superficie en pendiente.'),
  Q('Las máquinas formadas por varias máquinas simples (como unas tijeras o una bicicleta) se llaman…', 'máquinas compuestas', ['máquinas simples', 'herramientas rotas', 'motores'], 'Máquina compuesta = varias máquinas simples trabajando juntas.', 'Compuesta = de varias piezas.'),
  Q('En las fases de un proyecto, ¿qué viene después de «diseñar»?', 'planificar', ['pensar', 'evaluar', 'difundir'], 'El orden es: pensar, diseñar, planificar, realizar, evaluar y difundir.', 'Primero decides cómo es; después organizas los pasos.'),
  Q('En un proyecto, la última fase es…', 'difundir', ['pensar', 'diseñar', 'realizar'], 'Al final se difunde: se cuenta lo que se ha hecho.', 'Compartir lo que has hecho.'),
  Q('En la fase de «evaluar» de un proyecto…', 'compruebas si funciona y qué se puede mejorar', ['empiezas a construir', 'tiras todo a la basura', 'solo dibujas el plano'], 'Evaluar es revisar el resultado y pensar cómo mejorarlo.', 'Se hace cuando ya está construido.'),
  Q('¿Qué invento sirve para ver las estrellas de cerca?', 'el telescopio', ['el microscopio', 'la balanza', 'el termómetro'], 'El telescopio acerca lo que está muy lejos; el microscopio, lo que es muy pequeño.', 'Tele = lejos.'),
  Q('Un puente que se sostiene con cables colgados de grandes torres es un puente…', 'colgante', ['de arco', 'de vigas', 'levadizo'], 'Los puentes colgantes cuelgan de cables sujetos a torres.', 'Cuelga de cables.'),
  Q('¿Qué hace que un barco pueda flotar sobre el agua?', 'su forma hueca empuja mucha agua', ['que sea muy pesado', 'que tenga velas', 'que sea azul'], 'Un barco es hueco: ocupa mucho volumen y el agua lo empuja hacia arriba.', 'Piensa en el volumen que ocupa.')
];

/* ---------- CIENCIAS SOCIALES ---------- */
const SOC = [
  Q('La Prehistoria termina con la invención de…', 'la escritura', ['la rueda', 'el fuego', 'la imprenta'], 'La Prehistoria acaba cuando aparece la escritura; desde entonces empieza la Historia.', 'Prehistoria = antes de la escritura.'),
  Q('¿Cuál de estas edades es la más antigua?', 'la Prehistoria', ['la Edad Media', 'la Edad Moderna', 'la Edad Contemporánea'], 'El orden es: Prehistoria, Edad Antigua, Edad Media, Edad Moderna y Edad Contemporánea.', 'La primera de todas.'),
  Q('Hoy vivimos en la…', 'Edad Contemporánea', ['Edad Media', 'Prehistoria', 'Edad Antigua'], 'Estamos en la Edad Contemporánea, que empezó en 1789.', 'Es la más reciente.'),
  Q('¿En qué año llegó Cristóbal Colón a América?', '1492', ['1392', '1592', '1429'], 'Colón llegó a América en 1492.', 'Fue a finales del siglo XV.'),
  Q('¿Cómo se llamaban las tres carabelas de Colón?', 'La Pinta, La Niña y La Santa María', ['La Pinta, La Victoria y La Santa María', 'La Niña, La Estrella y La Pinta', 'La Santa María, La Rosa y La Niña'], 'Las tres carabelas fueron La Pinta, La Niña y La Santa María.', 'La mayor se llamaba «La Santa María».'),
  Q('Las pinturas de la cueva de Altamira son de…', 'la Prehistoria', ['la Edad Media', 'la Edad Moderna', 'hace cien años'], 'Son pinturas rupestres de hace unos 15 000 años: Prehistoria.', 'Las hicieron personas que vivían en cuevas.'),
  Q('La cueva de Altamira está en…', 'Cantabria', ['Andalucía', 'Madrid', 'Cataluña'], 'Altamira está en Cantabria, en el norte de España.', 'Está en el norte, junto al mar Cantábrico.'),
  Q('Un descubrimiento de la Prehistoria que permitió cocinar y calentarse es…', 'el fuego', ['la electricidad', 'el gas', 'la imprenta'], 'Dominar el fuego cambió la vida de los primeros humanos.', 'Calienta y cocina.'),
  Q('En el Neolítico las personas empezaron a…', 'cultivar la tierra y criar animales', ['vivir en cuevas', 'escribir libros', 'viajar a América'], 'Con la agricultura y la ganadería dejaron de ser nómadas y formaron poblados.', 'Dejaron de ir de un sitio a otro.'),
  Q('Una carta de hace 200 años es una fuente histórica…', 'escrita', ['oral', 'material', 'musical'], 'Las fuentes escritas son documentos: cartas, libros, mapas…', 'Se puede leer.'),
  Q('Un hacha de piedra de la Prehistoria es una fuente histórica…', 'material', ['escrita', 'oral', 'digital'], 'Los objetos antiguos son fuentes materiales.', 'Es un objeto que se puede tocar.'),
  Q('Lo que te cuenta tu abuelo sobre cuando era pequeño es una fuente…', 'oral', ['escrita', 'material', 'gráfica'], 'Las fuentes orales son los relatos que se cuentan de palabra.', 'Se cuenta hablando.'),
  Q('¿Quién estudia los restos antiguos que encuentra bajo tierra?', 'el arqueólogo', ['el astrónomo', 'el bibliotecario', 'el cartero'], 'Los arqueólogos excavan y estudian restos del pasado.', 'Excava para descubrir el pasado.'),
  Q('Un siglo tiene…', '100 años', ['10 años', '1000 años', '50 años'], 'Un siglo son 100 años; una década, 10; un milenio, 1000.', 'Siglo = cien.'),
  Q('¿Qué se guarda en un museo?', 'objetos de arte o de historia para conservarlos', ['solo juguetes nuevos', 'comida', 'ropa de la tienda'], 'Los museos conservan y enseñan objetos importantes del pasado y del arte.', 'Allí se cuida el patrimonio.'),
  Q('En el año 711 llegaron a la Península Ibérica desde el norte de África los…', 'musulmanes', ['romanos', 'vikingos', 'egipcios'], 'Los musulmanes llegaron en el 711 y crearon Al-Ándalus.', 'Fue en la Edad Media.'),
  Q('Al-Ándalus era la parte de la Península gobernada por los…', 'musulmanes', ['romanos', 'cristianos', 'prehistóricos'], 'Al-Ándalus fue el territorio musulmán de la Península durante la Edad Media.', 'Al-Ándalus es un nombre de origen árabe.'),
  Q('La Alhambra, un palacio de la época musulmana, está en…', 'Granada', ['Madrid', 'Cantabria', 'Salamanca'], 'La Alhambra está en Granada.', 'Es una ciudad de Andalucía.'),
  Q('¿Cuál de estos monumentos está en Madrid?', 'la Puerta de Alcalá', ['la Giralda', 'la Sagrada Familia', 'el Acueducto'], 'La Puerta de Alcalá está en Madrid. La Giralda, en Sevilla; la Sagrada Familia, en Barcelona; el Acueducto, en Segovia.', 'Piensa en la capital de España.'),
  Q('¿En qué ciudad está el Museo del Prado?', 'Madrid', ['Barcelona', 'Sevilla', 'Valencia'], 'El Museo del Prado es uno de los museos más importantes del mundo y está en Madrid.', 'Es de la capital.'),
  Q('¿Cuál de estos edificios de Madrid es un palacio de los reyes?', 'el Palacio Real', ['el Museo del Prado', 'la Plaza Mayor', 'el parque del Retiro'], 'El Palacio Real es el palacio oficial de los reyes de España.', 'Palacio de reyes: real.'),
  Q('Los castillos y las catedrales góticas son de la…', 'Edad Media', ['Prehistoria', 'Edad Contemporánea', 'Edad Antigua'], 'En la Edad Media se construyeron muchos castillos y catedrales.', 'Caballeros, reyes y castillos.')
];

/* ---------- INGLÉS (Unit 5: rutinas, la hora, 3.ª persona · Unit 6: la playa, presente continuo) ---------- */
const VOC = [['get up', 'levantarse'], ['have breakfast', 'desayunar'], ['go to school', 'ir al colegio'], ['go to bed', 'irse a la cama'], ['have lunch', 'comer'], ['brush your teeth', 'lavarse los dientes'],
  ['make a sandcastle', 'hacer un castillo de arena'], ['put on sun cream', 'ponerse crema solar'], ['sand', 'arena'], ['shell', 'concha'], ['towel', 'toalla'], ['bucket', 'cubo']];
const HORAS = [['7:00', "It's seven o'clock", ["It's half past seven", "It's quarter to seven", "It's quarter past eight"]], ['7:30', "It's half past seven", ["It's seven o'clock", "It's quarter past seven", "It's half past eight"]],
  ['8:15', "It's quarter past eight", ["It's quarter to eight", "It's half past eight", "It's eight o'clock"]], ['6:45', "It's quarter to seven", ["It's quarter past six", "It's half past six", "It's quarter to six"]],
  ['9:00', "It's nine o'clock", ["It's half past nine", "It's quarter past nine", "It's ten o'clock"]], ['10:30', "It's half past ten", ["It's ten o'clock", "It's half past nine", "It's quarter past ten"]]];
const ING = [
  ...HORAS.map(([h, ok, bad]) => () => Q(`¿Cómo se dice la hora ${h} en inglés?`, ok, bad, `${h} → ${ok}.`, 'o’clock = en punto · quarter = cuarto · half = media.')),
  ...VOC.map(([en, es], i) => () => {
    const others = VOC.filter((_, k) => k != i);
    return i % 2
      ? Q(`¿Qué significa «${en}»?`, es, pickN(others, 3).map(o => o[1]), `«${en}» significa «${es}».`, 'Mira si te suena alguna palabra.')
      : Q(`¿Cómo se dice «${es}» en inglés?`, en, pickN(others, 3).map(o => o[0]), `«${es}» se dice «${en}».`, 'Piensa en las palabras que has visto en clase.');
  }),
  Q('She ___ up at seven o’clock.', 'gets', ['get', 'getting', 'is get'], 'Con he/she/it, el verbo en presente lleva -s: she gets.', 'He/she/it → verbo + s.'),
  Q('He ___ breakfast at eight.', 'has', ['have', 'haves', 'having'], 'Con he/she/it, «have» cambia a «has».', '«Have» es especial: he has.'),
  Q('My brother ___ to school by bus.', 'goes', ['go', 'going', 'gos'], 'Con he/she/it, «go» cambia a «goes».', '«Go» es especial: he goes.'),
  Q('I ___ to bed at nine.', 'go', ['goes', 'going', 'gos'], 'Con «I» el verbo no lleva -s: I go.', 'Solo he/she/it llevan -s.'),
  Q('They ___ swimming in the sea.', 'are', ['is', 'am', 'be'], 'Presente continuo: they + are + verbo con -ing.', 'They → are.'),
  Q('I ___ making a sandcastle.', 'am', ['is', 'are', 'be'], 'Presente continuo: I + am + verbo con -ing.', 'I → am.'),
  Q('She ___ putting on sun cream.', 'is', ['are', 'am', 'be'], 'Presente continuo: she + is + verbo con -ing.', 'She → is.'),
  Q('«What are you doing?» se usa para preguntar…', 'lo que estás haciendo ahora', ['lo que hiciste ayer', 'lo que haces cada día', 'dónde vives'], 'El presente continuo habla de lo que pasa ahora mismo.', '-ing = ahora.'),
  Q('«I get up at seven» habla de…', 'una rutina (lo que haces cada día)', ['lo que pasa ahora mismo', 'lo que pasó ayer', 'lo que harás mañana'], 'El presente simple habla de rutinas.', 'Cada día = presente simple.')
];

/* ---------- PREGUNTAS SORPRESA DE MÚSICA, PLÁSTICA Y EDUCACIÓN FÍSICA ----------
   Genéricas de 3.º (el documento de contenidos no las recoge): que el profe las revise. */
const ARTE = {
  musica: { nombre: 'Música', pool: [
    Q('¿A qué familia de instrumentos pertenece la flauta?', 'viento', ['cuerda', 'percusión', 'teclado'], 'La flauta suena al soplar: es un instrumento de viento.', 'Se toca soplando.'),
    Q('¿A qué familia de instrumentos pertenece el tambor?', 'percusión', ['viento', 'cuerda', 'voz'], 'El tambor suena al golpearlo: percusión.', 'Se toca golpeando.'),
    Q('¿A qué familia de instrumentos pertenece el violín?', 'cuerda', ['viento', 'percusión', 'voz'], 'El violín suena al frotar sus cuerdas con un arco.', 'Tiene cuerdas.'),
    Q('¿Cuántas notas musicales hay?', '7', ['5', '8', '12'], 'Las notas son: do, re, mi, fa, sol, la y si.', 'Do, re, mi, fa, sol, la, si.')
  ] },
  plastica: { nombre: 'Plástica', pool: [
    Q('¿Cuáles son los colores primarios?', 'rojo, azul y amarillo', ['rojo, verde y blanco', 'naranja, verde y morado', 'negro, blanco y gris'], 'Con los tres primarios se pueden mezclar muchos colores.', 'No se pueden conseguir mezclando otros.'),
    Q('Si mezclas azul y amarillo, sale…', 'verde', ['naranja', 'morado', 'marrón'], 'Azul + amarillo = verde.', 'Piensa en la hierba.'),
    Q('Si mezclas rojo y amarillo, sale…', 'naranja', ['verde', 'morado', 'gris'], 'Rojo + amarillo = naranja.', 'Como la fruta.'),
    Q('¿Cuál de estos es un color cálido?', 'el rojo', ['el azul', 'el verde', 'el violeta'], 'Los colores cálidos recuerdan al fuego y al sol: rojo, naranja y amarillo.', 'Piensa en el fuego.')
  ] },
  ef: { nombre: 'Educación Física', pool: [
    Q('Antes de hacer ejercicio conviene hacer…', 'calentamiento', ['una siesta', 'una comida grande', 'nada'], 'El calentamiento prepara los músculos y evita lesiones.', 'Prepara el cuerpo.'),
    Q('Si tu equipo pierde un juego, lo más deportivo es…', 'felicitar al otro equipo', ['enfadarte', 'decir que han hecho trampas', 'irte'], 'Respetar y felicitar a los rivales es jugar limpio.', 'Se llama deportividad.'),
    Q('Después de hacer deporte es bueno…', 'beber agua', ['quedarte sin beber', 'tomar solo dulces', 'dormir enseguida'], 'Al sudar perdemos agua: hay que hidratarse.', 'Tienes sed.'),
    Q('Al terminar la clase, estirar los músculos y respirar despacio se llama…', 'vuelta a la calma', ['calentamiento', 'partido', 'carrera'], 'La vuelta a la calma relaja el cuerpo tras el ejercicio.', 'Es lo contrario de calentar.')
  ] }
};

const AREAS = [
  { id: 'len', badge: 'LEN', name: 'Prueba de las Palabras', asig: 'Lengua', desc: 'Ortografía, verbos, oraciones, poesía y teatro.', pool: LEN },
  { id: 'mat', badge: 'MAT', name: 'Prueba de los Números', asig: 'Matemáticas', desc: 'Medidas, ángulos, polígonos y perímetros.', pool: MAT },
  { id: 'nat', badge: 'NAT', name: 'Prueba de la Naturaleza', asig: 'Naturales', desc: 'Materia, energía, máquinas e inventos.', pool: NAT },
  { id: 'soc', badge: 'HIS', name: 'Prueba del Tiempo', asig: 'Sociales', desc: 'Historia, fuentes y monumentos.', pool: SOC },
  { id: 'ing', badge: 'ENG', name: 'Prueba de los Idiomas', asig: 'Inglés', desc: 'Rutinas, la hora y la playa.', pool: ING }
];

/* 8 preguntas: 8 de la asignatura, o 7 + 1 sorpresa de arte si se indica */
function repaso(areaId, arte) {
  const A = AREAS.find(a => a.id == areaId), art = ARTE[arte];
  const qs = take(A.pool, art ? 7 : 8);
  if (art) {
    const s = take(art.pool, 1)[0];
    s.q = `Pregunta sorpresa de ${art.nombre}: ${s.q}`;
    qs.splice(R(0, qs.length), 0, s);
  }
  qs.forEach((q, i) => { q.q = `${i + 1} de ${qs.length}. ${q.q}`; });
  return qs;
}
CONTENT.repaso = repaso;
CONTENT.repasoAreas = AREAS.map(({ pool, ...a }) => a);
CONTENT.repasoArtes = Object.keys(ARTE);
CONTENT.repasoBanks = { len: LEN, mat: MAT, nat: NAT, soc: SOC, ing: ING, arte: ARTE }; // para comprobar el banco
})();
