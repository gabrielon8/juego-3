/* =========================================================
   MÁS PREGUNTAS DE REPASO DEL 1.er TRIMESTRE DE 3.º (dic. 2026)
   Se suman a los bancos de js/repaso-3.js con CONTENT.repasoAdd(banco, nivel, preguntas, tema):
     nivel de dificultad: 0 fácil · 1 media · 2 difícil (lo usa porNivel según el rival)
     tema: el del informe del alumno (asignatura = la del banco)
   Basadas en «Contenidos por trimestre y curso, programaciones 26-27» (3.º, 1.er trimestre).
   Muchas son generadores (cambian en cada partida) para que El Reto no se quede corto.
   ========================================================= */
(() => {
const { R, pick, shuf, pickN, Q, N, ord, digs, noCarry, noBorrow, carries, borrows } = CONTENT.repasoH;
const A = CONTENT.repasoAdd;
const NOMBRES = ['Lucía', 'Mateo', 'Sara', 'Pablo', 'Irene', 'Hugo', 'Carla', 'Dani', 'Marta', 'Leo'];

/* =============================== LENGUA =============================== */
const SIL = [['sol', 'sol'], ['pan', 'pan'], ['flor', 'flor'], ['tren', 'tren'], ['casa', 'ca-sa'], ['mesa', 'me-sa'], ['coche', 'co-che'], ['libro', 'li-bro'], ['árbol', 'ár-bol'], ['camión', 'ca-mión'], ['zapato', 'za-pa-to'], ['ventana', 'ven-ta-na'], ['plátano', 'plá-ta-no'], ['jirafa', 'ji-ra-fa'], ['pájaro', 'pá-ja-ro'], ['elefante', 'e-le-fan-te'], ['mariposa', 'ma-ri-po-sa'], ['chocolate', 'cho-co-la-te'], ['bicicleta', 'bi-ci-cle-ta'], ['ordenador', 'or-de-na-dor'], ['murciélago', 'mur-cié-la-go'], ['teléfono', 'te-lé-fo-no'], ['escuela', 'es-cue-la'], ['cuaderno', 'cua-der-no'], ['peine', 'pei-ne'], ['música', 'mú-si-ca']];
const porSil = n => n == 1 ? 'monosílaba' : n == 2 ? 'bisílaba' : n == 3 ? 'trisílaba' : 'polisílaba';
A('len', 0, [
  () => { const [w, s] = pick(SIL), n = s.split('-').length; return N(`¿Cuántas sílabas tiene «${w}»?`, n, [n + 1, n - 1, n + 2, 2, 3], `${s}: ${n} sílaba${n > 1 ? 's' : ''}.`, 'Di la palabra despacio y da una palmada por cada golpe de voz.'); },
  () => { const [w, s] = pick(SIL), n = s.split('-').length; return Q(`«${w}» es una palabra…`, porSil(n), ['monosílaba', 'bisílaba', 'trisílaba', 'polisílaba'], `${s}: ${n} sílaba${n > 1 ? 's' : ''}, así que es ${porSil(n)}.`, 'Mono = 1, bi = 2, tri = 3, poli = 4 o más.'); },
  Q('Una palabra monosílaba tiene…', 'una sola sílaba', ['dos sílabas', 'tres sílabas', 'cuatro o más sílabas'], 'Mono significa «uno»: sol, pan o flor tienen una sola sílaba.', 'Mono = uno.'),
  Q('Una palabra polisílaba tiene…', 'cuatro o más sílabas', ['una sílaba', 'dos sílabas', 'tres sílabas'], 'Poli significa «muchas»: ma-ri-po-sa tiene cuatro sílabas.', 'Poli = muchas.')
], 'Gramática');
A('len', 0, [
  () => { const [m, f] = pick([['niño', 'niña'], ['gato', 'gata'], ['profesor', 'profesora'], ['actor', 'actriz'], ['rey', 'reina'], ['padre', 'madre'], ['caballo', 'yegua'], ['hombre', 'mujer'], ['tío', 'tía'], ['perro', 'perra']]); const o = ['niña', 'gata', 'madre', 'reina', 'mujer', 'perra', 'tía', 'yegua'].filter(x => x != f); return Q(`¿Cuál es el femenino de «${m}»?`, f, pickN(o, 3), `El femenino de «${m}» es «${f}».`, 'Fíjate en si cambia la terminación o si es otra palabra.'); },
  () => { const [w, n] = pick([['gatos', 'plural'], ['mesa', 'singular'], ['flores', 'plural'], ['lápiz', 'singular'], ['relojes', 'plural'], ['luz', 'singular'], ['peces', 'plural'], ['niño', 'singular']]); return Q(`«${w}» está en…`, n, ['singular', 'plural'], `«${w}» está en ${n}.`, 'Singular = uno · plural = varios.'); }
], 'Gramática');
A('len', 1, [
  () => { const [s, p, ...m] = pick([['lápiz', 'lápices', 'lápizes', 'lápizs', 'lápiz'], ['luz', 'luces', 'luzes', 'luzs', 'lus'], ['pez', 'peces', 'pezes', 'pezs', 'pes'], ['vez', 'veces', 'vezes', 'vezs', 'ves'], ['papel', 'papeles', 'papels', 'papelles', 'papeleses'], ['reloj', 'relojes', 'relojs', 'relojses', 'reloges'], ['canción', 'canciones', 'cancións', 'cancines', 'cancioneses'], ['árbol', 'árboles', 'árbols', 'arboles', 'árbolses'], ['autobús', 'autobuses', 'autobúses', 'autobuss', 'autobusos'], ['jardín', 'jardines', 'jardínes', 'jardins', 'jardinses']]); return Q(`¿Cuál es el plural de «${s}»?`, p, m, `${s} → ${p}.`, 'Si acaba en consonante, añadimos -es. Si acaba en z, la z cambia a c.'); },
  () => { const w = ['coche', 'casa', 'nube', 'perro'][R(0, 3)]; return Q(`¿Cuál es el plural de «${w}»?`, w + 's', [w + 'es', w, w + 'ss'], `${w} → ${w}s: si acaba en vocal, añadimos -s.`, 'Si acaba en vocal, solo añadimos -s.'); }
], 'Gramática');
A('len', 1, [
  () => { const t = pick(['agudas', 'llanas', 'esdrújulas']), L = { agudas: ['café', 'canción', 'papel', 'reloj', 'camión', 'jamás', 'sofá', 'jardín', 'balcón'], llanas: ['mesa', 'árbol', 'lápiz', 'césped', 'azúcar', 'carro', 'cárcel', 'fácil'], esdrújulas: ['música', 'teléfono', 'pájaro', 'plátano', 'murciélago', 'cántaro', 'sábado', 'médico', 'último'] }, o = Object.keys(L).filter(k => k != t); const tipo = t.slice(0, -1) + (t == 'esdrújulas' ? 'a' : 'a'); return Q(`¿Cuál de estas palabras es ${t == 'agudas' ? 'aguda' : t == 'llanas' ? 'llana' : 'esdrújula'}?`, pick(L[t]), [...pickN(L[o[0]], 2), pick(L[o[1]])], `Se mira qué sílaba suena más fuerte: la última (aguda), la penúltima (llana) o la antepenúltima (esdrújula).`, 'Dila en voz alta marcando la sílaba más fuerte.'); }
], 'Gramática');
A('len', 2, [
  Q('«Canción» lleva tilde porque es…', 'aguda y termina en n', ['llana y termina en n', 'esdrújula', 'aguda y termina en l'], 'Las agudas llevan tilde si acaban en n, s o vocal: can-CIÓN.', 'Es aguda: la fuerte es la última.'),
  Q('«Árbol» lleva tilde porque es una palabra…', 'llana que no acaba en n, s ni vocal', ['aguda que acaba en l', 'esdrújula', 'aguda que acaba en n'], 'Las llanas llevan tilde si NO acaban en n, s o vocal. «Árbol» acaba en l.', 'Es llana y termina en l.'),
  Q('«Mesa» no lleva tilde porque es llana y termina en…', 'vocal', ['l', 'z', 'r'], 'Las llanas solo llevan tilde cuando NO terminan en n, s o vocal.', 'Mira cómo acaba.')
], 'Ortografía y puntuación');
A('len', 0, [
  () => { const [a, b, g] = pick([['alto', 'bajo', 1], ['grande', 'pequeño', 1], ['ancho', 'estrecho', 1], ['día', 'noche', 2], ['abrir', 'cerrar', 3], ['caliente', 'frío', 4], ['subir', 'bajar', 5], ['rápido', 'lento', 6], ['limpio', 'sucio', 7], ['feliz', 'triste', 8], ['fuerte', 'débil', 9], ['duro', 'blando', 10], ['ganar', 'perder', 11], ['lleno', 'vacío', 12], ['nuevo', 'viejo', 13]]); const L = [['alto', 'bajo', 1], ['grande', 'pequeño', 1], ['día', 'noche', 2], ['abrir', 'cerrar', 3], ['caliente', 'frío', 4], ['subir', 'bajar', 5], ['rápido', 'lento', 6], ['limpio', 'sucio', 7], ['feliz', 'triste', 8], ['fuerte', 'débil', 9], ['duro', 'blando', 10], ['ganar', 'perder', 11], ['lleno', 'vacío', 12], ['nuevo', 'viejo', 13]]; return Q(`El antónimo de «${a}» es…`, b, pickN(L.filter(x => x[2] != g), 3).map(x => x[1]), `«${a}» y «${b}» significan lo contrario.`, 'Antónimo = significa lo contrario.'); },
  () => { const [a, b] = pick([['comenzar', 'empezar'], ['hablar', 'conversar'], ['coche', 'automóvil'], ['mirar', 'observar'], ['enfadado', 'enojado'], ['chico', 'muchacho'], ['terminar', 'acabar'], ['gritar', 'chillar'], ['pequeño', 'diminuto'], ['rápido', 'veloz']]); const o = ['alegre', 'cerrar', 'frío', 'saltar', 'verde', 'dormir', 'lejos', 'mañana'].filter(x => x != b); return Q(`Un sinónimo de «${a}» es…`, b, pickN(o, 3), `«${a}» y «${b}» significan casi lo mismo.`, 'Sinónimo = significa lo mismo.'); },
  () => { const [b, d, a] = pick([['casa', 'casita', 'casona'], ['libro', 'librito', 'librote'], ['perro', 'perrito', 'perrazo'], ['pelota', 'pelotita', 'pelotona'], ['mesa', 'mesita', 'mesona'], ['gato', 'gatito', 'gatazo']]), dim = Math.random() < .5; return Q(`«${dim ? d : a}» es un… de «${b}».`, dim ? 'diminutivo' : 'aumentativo', ['diminutivo', 'aumentativo', 'sinónimo', 'antónimo'], `«${dim ? d : a}» es ${dim ? 'más pequeño' : 'más grande'} que «${b}»: es un ${dim ? 'diminutivo' : 'aumentativo'}.`, 'Diminutivo = más pequeño · aumentativo = más grande.'); }
], 'Vocabulario');
A('len', 1, [
  () => { const [w, f] = pick([['cumpleaños', 'cumple + años'], ['sacacorchos', 'saca + corchos'], ['rompecabezas', 'rompe + cabezas'], ['pasatiempo', 'pasa + tiempo'], ['mediodía', 'medio + día'], ['telaraña', 'tela + araña'], ['lavamanos', 'lava + manos'], ['tocadiscos', 'toca + discos'], ['cortaúñas', 'corta + uñas']]); const o = ['cuerda + pelo', 'mesa + silla', 'pan + queso', 'sol + luna', 'casa + año', 'tiempo + piedra']; return Q(`¿Qué dos palabras forman «${w}»?`, f, pickN(o, 3), `${w} = ${f}: es una palabra compuesta.`, 'Una palabra compuesta junta dos palabras en una.'); },
  () => { const c = pick(['paraguas', 'rascacielos', 'girasol', 'sacapuntas', 'abrelatas', 'lavaplatos', 'cumpleaños', 'rompecabezas']), s = pickN(['zapato', 'mesa', 'cuchara', 'ventana', 'jirafa', 'cuaderno', 'ratón'], 3); return Q('¿Cuál de estas palabras es compuesta?', c, s, `«${c}» se forma uniendo dos palabras.`, 'Busca la que se pueda partir en dos palabras con sentido.'); },
  () => { const [s, m] = pick([['DNI', 'Documento Nacional de Identidad'], ['ONU', 'Organización de las Naciones Unidas'], ['UE', 'Unión Europea'], ['ONG', 'Organización No Gubernamental'], ['RAE', 'Real Academia Española'], ['AVE', 'Alta Velocidad Española'], ['DGT', 'Dirección General de Tráfico']]); const o = ['Documento Nacional de Identidad', 'Organización de las Naciones Unidas', 'Unión Europea', 'Organización No Gubernamental', 'Real Academia Española', 'Alta Velocidad Española', 'Dirección General de Tráfico'].filter(x => x != m); return Q(`¿Qué significa la sigla «${s}»?`, m, pickN(o, 3), `${s} = ${m}.`, 'Una sigla se forma con las iniciales de varias palabras.'); },
  () => { const [p] = pick([['ratón'], ['planta'], ['llave'], ['banco'], ['sierra'], ['gato'], ['hoja'], ['pie']]); return Q('¿Cuál de estas palabras tiene más de un significado?', p, pickN(['zapato', 'jirafa', 'mochila', 'bufanda', 'elefante', 'zanahoria', 'sombrero', 'pirámide'], 3), `«${p}» es polisémica: tiene varios significados según la frase.`, 'Polisemia = una palabra, varios significados.'); },
  () => { const [w, b] = pick([['panadero', 'pan'], ['panadería', 'pan'], ['florero', 'flor'], ['lechero', 'leche'], ['zapatero', 'zapato'], ['librería', 'libro'], ['marinero', 'mar'], ['soleado', 'sol'], ['pescador', 'pez'], ['papelera', 'papel']]); const o = ['pantalla', 'flecha', 'lechuga', 'zarpa', 'libre', 'mármol', 'soldado', 'peso', 'papá', 'panda'].filter(x => !x.startsWith(b.slice(0, 3))); return Q(`¿De qué palabra viene «${w}»?`, b, pickN(['sol', 'mar', 'flor', 'pan', 'luz', 'pez', 'leche', 'libro', 'papel', 'zapato'].filter(x => x != b), 3), `«${w}» es una palabra derivada de «${b}».`, 'Las palabras de la misma familia comparten la raíz.'); }
], 'Vocabulario');
A('len', 2, [
  () => { const [b, f, n] = pick([['mar', ['marino', 'marinero', 'submarino'], ['mármol', 'marcha', 'martes']], ['pan', ['panadero', 'panadería', 'panecillo'], ['pantalla', 'panda', 'pandero']], ['flor', ['florero', 'floristería', 'florecer'], ['flotador', 'flecha', 'flaco']], ['leche', ['lechero', 'lechería', 'lechera'], ['lechuga', 'lecho', 'lengua']], ['zapato', ['zapatería', 'zapatero', 'zapatilla'], ['zarza', 'zafiro', 'zarpa']], ['libro', ['librería', 'librero', 'librito'], ['libre', 'liebre', 'libélula']], ['sol', ['soleado', 'solecito', 'asolear'], ['soldado', 'solo', 'solución']], ['pez', ['pescador', 'pescado', 'pecera'], ['peso', 'pedir', 'peine']], ['papel', ['papelera', 'papelería', 'papelito'], ['papá', 'pañal', 'papagayo']]]); return Q(`¿Qué palabra NO es de la familia de «${b}»?`, pick(n), f, `Las palabras de la familia de «${b}» comparten su raíz; la otra solo empieza parecido.`, 'No basta con que empiece igual: tiene que tener relación de significado.'); },
  () => { const g = pick([['cama', 'casa', 'cola', 'cuna'], ['mano', 'mesa', 'mono', 'mula'], ['pato', 'pelo', 'piso', 'puma'], ['sol', 'sapo', 'seta', 'silla'], ['luna', 'lupa', 'lata', 'lima'], ['rana', 'rosa', 'red', 'rueda']]), s = g.slice().sort(ord), first = Math.random() < .5; return Q(`¿Qué palabra va ${first ? 'primero' : 'la última'} en el diccionario?`, first ? s[0] : s[3], g, `Si empiezan igual, se mira la segunda letra (y la tercera): ${s.join(', ')}.`, 'Compara la segunda letra de cada palabra.'); }
], 'Vocabulario');
A('len', 0, [
  Q('Los nombres de personas y de ciudades se escriben con…', 'mayúscula', ['minúscula', 'tilde', 'coma'], 'Lucía, Madrid o España empiezan por mayúscula.', 'Son nombres propios.'),
  Q('Al final de una oración ponemos…', 'punto', ['dos puntos', 'coma', 'tilde'], 'El punto y seguido o final cierra la oración.', 'Cierra la frase.'),
  Q('¿Qué signos encierran una exclamación?', '¡ y !', ['¿ y ?', '« y »', '( y )'], 'Las exclamaciones se abren con ¡ y se cierran con !', 'Se abren y se cierran.'),
  Q('¿Cuál de estas frases es una pregunta?', '¿Qué hora es?', ['¡Qué calor hace!', 'Hoy es lunes.', 'Me gusta el chocolate.'], 'Las preguntas llevan ¿ al principio y ? al final.', 'Lleva signos de interrogación.'),
  Q('¿Cuántas vocales tiene el abecedario?', '5', ['4', '6', '7'], 'Las vocales son a, e, i, o y u.', 'a, e, i, o, u.')
], 'Ortografía y puntuación');
A('len', 1, [
  Q('Después del saludo de una carta, como en «Querido Pablo», ponemos…', 'dos puntos', ['coma', 'punto final', 'exclamación'], 'Querido Pablo: …', 'Anuncian lo que viene después.'),
  Q('¿Cuál de estas frases está bien puntuada?', 'Compré pan, leche y huevos.', ['Compré, pan leche y huevos.', 'Compré pan leche, y huevos.', 'Compré pan leche y, huevos.'], 'En una lista, la coma separa los elementos y antes de «y» no se pone.', 'Una coma entre elementos, y ninguna antes de «y».'),
  Q('Los días de la semana y los meses del año se escriben con…', 'minúscula', ['mayúscula', 'tilde en todas', 'comillas'], 'En español: lunes, martes, enero, febrero… van con minúscula (salvo al empezar la frase).', 'No son nombres propios.'),
  Q('¿Cuál está bien escrita?', 'El lunes iré a Madrid.', ['El Lunes iré a Madrid.', 'el lunes iré a madrid.', 'El lunes iré a madrid.'], 'Mayúscula al empezar y en Madrid (nombre propio); «lunes» va con minúscula.', 'Madrid es nombre propio; lunes, no.')
], 'Ortografía y puntuación');
A('len', 0, [
  Q('«Había una vez una niña que vivía en un bosque». ¿Qué parte del cuento es?', 'el inicio', ['el nudo', 'el desenlace', 'el título'], 'Al inicio se presentan los personajes y el lugar.', 'Así empiezan muchos cuentos.'),
  Q('«Y desde entonces, todos vivieron felices». ¿Qué parte del cuento es?', 'el desenlace', ['el inicio', 'el nudo', 'el título'], 'En el desenlace se resuelve el problema y termina la historia.', 'Es el final.'),
  Q('«De pronto, un dragón se llevó el tesoro del pueblo». ¿Qué parte del cuento es?', 'el nudo', ['el inicio', 'el desenlace', 'el título'], 'En el nudo ocurre el problema.', 'Aquí empieza el problema.'),
  Q('En una fábula, los personajes suelen ser…', 'animales que hablan y actúan como personas', ['solo reyes y reinas', 'robots del futuro', 'cantantes famosos'], 'En las fábulas, los animales hablan y enseñan una lección.', 'Piensa en La liebre y la tortuga.')
], 'Textos y lectura');
A('len', 1, [
  Q('Un texto que cuenta lo que les pasa a unos personajes es un texto…', 'narrativo', ['expositivo', 'una receta', 'un cartel'], 'Los textos narrativos cuentan historias.', 'Narrar = contar.'),
  Q('¿Cuál de estos textos es expositivo?', 'Un artículo que explica cómo viven las abejas', ['Un cuento de un dragón', 'Un poema de amor', 'Una carta a una amiga'], 'Los textos expositivos explican datos de forma ordenada.', 'Exponer = explicar.'),
  Q('Adivinanza: «Tengo agujas y no coso, tengo números y no sé contar». ¿Qué es?', 'el reloj', ['la aguja', 'el calendario', 'la regla'], 'Las agujas y los números del reloj.', 'Piensa en algo que da la hora.'),
  Q('Adivinanza: «Blanca por dentro, verde por fuera. Si quieres que te lo diga, espera». ¿Qué es?', 'la pera', ['la lechuga', 'el pepino', 'la manzana'], 'Es verde por fuera y blanca por dentro: la pera (pera… espera).', 'Fíjate en la rima: «espera».'),
  Q('Lee: «Ana tiene un perro pequeño que se llama Nube. Todos los días lo saca a pasear al parque». ¿Cómo se llama el perro?', 'Nube', ['Ana', 'Parque', 'Pequeño'], 'El texto dice que el perro se llama Nube.', 'Busca el nombre en el texto.'),
  Q('Lee: «Pedro se levantó temprano, desayunó leche con galletas y cogió su mochila. Después fue andando al colegio». ¿Qué hizo Pedro después de desayunar?', 'cogió su mochila', ['se acostó otra vez', 'fue al parque', 'vio la tele'], 'Primero desayunó y después cogió la mochila.', 'Fíjate en el orden.'),
  Q('Lee: «El erizo es un animal pequeño cubierto de púas. Cuando tiene miedo, se hace una bola para protegerse». ¿Por qué se hace una bola el erizo?', 'para protegerse', ['para dormir', 'para jugar', 'para comer'], 'El texto dice que lo hace cuando tiene miedo, para protegerse.', 'Está en la última frase.'),
  Q('Lee: «En otoño, las hojas de muchos árboles se vuelven amarillas y rojas y caen al suelo». ¿Qué les pasa a las hojas en otoño?', 'cambian de color y caen', ['se hacen más grandes', 'se vuelven azules', 'crecen más rápido'], 'El texto dice que cambian de color y caen.', 'Lee otra vez la frase.')
], 'Textos y lectura');
A('len', 2, [
  Q('En «La liebre y la tortuga», gana la tortuga porque no se rinde. ¿Cuál es la moraleja?', 'con constancia se consiguen las cosas', ['hay que correr siempre', 'las liebres son tontas', 'las tortugas son rápidas'], 'La moraleja es la enseñanza: ir despacio pero sin parar también lleva a la meta.', 'La moraleja es la lección.'),
  Q('Adivinanza: «Vuelo sin alas, silbo sin boca, azoto sin manos y lloro sin ojos». ¿Qué es?', 'el viento', ['el pájaro', 'la lluvia', 'el trueno'], 'El viento vuela, silba, azota y trae la lluvia.', 'Piensa en algo que no se ve, pero se nota.'),
  Q('Un texto expositivo puede tener…', 'un título, datos ordenados y a veces imágenes', ['solo dibujos', 'un desenlace con dragones', 'rimas en cada línea'], 'Los textos expositivos explican con datos y suelen llevar título e imágenes.', 'Explica, no cuenta una historia.')
], 'Textos y lectura');

/* ============================ MATEMÁTICAS ============================ */
const U = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
const D10 = ['diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve'];
const D20 = ['veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const DEC = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const CEN = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
const dos = n => n < 10 ? U[n] : n < 20 ? D10[n - 10] : n < 30 ? D20[n - 20] : DEC[Math.floor(n / 10)] + (n % 10 ? ' y ' + U[n % 10] : '');
const tres = n => n == 100 ? 'cien' : [CEN[Math.floor(n / 100)], dos(n % 100)].filter(Boolean).join(' ');
const palabras = n => { const m = Math.floor(n / 1000), r = n % 1000; return [m == 1 ? 'mil' : U[m] + ' mil', r ? tres(r) : ''].filter(Boolean).join(' '); };
const num4 = () => +shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).join('');
const swaps = n => { const a = digs(n); return [+[a[0], a[2], a[1], a[3]].join(''), +[a[0], a[1], a[3], a[2]].join(''), +[a[1], a[0], a[2], a[3]].join('')]; };
const POS = ['unidades', 'decenas', 'centenas', 'unidades de millar'];

A('mat', 0, [
  () => { const n = num4(), k = R(0, 3), d = digs(n)[3 - k]; return N(`En el número ${n}, ¿qué cifra ocupa el lugar de las ${POS[k]}?`, d, digs(n).filter(x => x != d), `En ${n}, las ${POS[k]} son ${d}.`, 'De derecha a izquierda: unidades, decenas, centenas y unidades de millar.'); },
  () => { const n = R(1000, 9998), up = Math.random() < .5, b = pick([n, 1999, 2999, 3999, 4999, 5999, 6999, 7999, 2000, 3000, 5000, 6000]); const base = b == n ? n : b; const r = up ? base + 1 : base - 1; return N(`¿Qué número va justo ${up ? 'después' : 'antes'} de ${base}?`, r, [base, r + 10, r - 10, r + 100, r + (up ? 2 : -2)], `${up ? 'Después' : 'Antes'} de ${base} va ${r}.`, 'Cuenta de uno en uno.'); },
  Q('1 centena equivale a…', '10 decenas', ['10 unidades', '100 decenas', '1 000 unidades'], '1 centena = 10 decenas = 100 unidades.', 'Una centena es 100.')
], 'Numeración');
A('mat', 1, [
  () => { const d = shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), nums = shuf([[0, 1, 2, 3], [0, 1, 3, 2], [1, 0, 2, 3], [2, 0, 1, 3], [3, 1, 2, 0], [1, 2, 3, 0]]).slice(0, 4).map(p => +p.map(i => d[i]).join('')), may = Math.random() < .5, ok = may ? Math.max(...nums) : Math.min(...nums); return N(`¿Cuál de estos números es el ${may ? 'mayor' : 'menor'}?`, ok, nums.filter(x => x != ok), `Se compara primero la cifra de las unidades de millar, luego las centenas… El ${may ? 'mayor' : 'menor'} es ${ok}.`, 'Empieza comparando la primera cifra de la izquierda.'); },
  () => { const n = num4(); return N(`¿Cómo se escribe con cifras «${palabras(n)}»?`, n, swaps(n), `${palabras(n)} = ${n}.`, 'Escribe primero los miles y luego las centenas, decenas y unidades.'); },
  () => { const n = num4(); return Q(`¿Cómo se lee ${n}?`, palabras(n), swaps(n).map(palabras), `${n} se lee «${palabras(n)}».`, 'Lee primero los miles.'); },
  () => { const a = R(1, 9), c = R(1, 9), d = R(1, 9); return N(`¿Qué número es ${a * 1000} + ${c * 10} + ${d}?`, +[a, 0, c, d].join(''), [+[a, c, d].join(''), +[a, c, 0, d].join(''), +[a, 0, d, c].join('')], `No hay centenas: ${a * 1000} + ${c * 10} + ${d} = ${a}0${c}${d}.`, 'Si falta un orden (como las centenas), ahí va un 0.'); },
  Q('1 unidad de millar equivale a…', '10 centenas', ['10 decenas', '100 unidades de millar', '10 unidades'], '1 000 = 10 centenas = 100 decenas.', 'Una unidad de millar es 1 000.')
], 'Numeración');
A('mat', 1, [
  () => { let a, b, c; do { a = R(120, 780); b = R(110, 560); c = R(100, 340); } while (a + b + c > 1500 || !(carries(a, b) || carries(a + b, c))); return N(`${a} + ${b} + ${c} = ?`, a + b + c, [a + b + c + 10, a + b + c - 10, a + b + c + 100, noCarry(a, b) + c], `${a} + ${b} + ${c} = ${a + b + c}.`, 'Suma de dos en dos, de derecha a izquierda.'); },
  () => { let a, b; do { a = R(1200, 6800); b = R(110, 3400); } while (!carries(a, b) || a + b > 9999); return N(`${a} + ◻ = ${a + b}`, b, [b + 10, b - 10, b + 100, a], `${a + b} − ${a} = ${b}.`, 'Resta: lo que falta es el total menos el sumando que conoces.'); },
  Q('En 12 + 8 = 20, los números 12 y 8 se llaman…', 'sumandos', ['factores', 'cocientes', 'restos'], 'Los números que se suman son los sumandos; el resultado es la suma.', 'Se suman.')
], 'Sumar y restar');
A('mat', 2, [
  () => { const b = pick([2, 3, 4, 5]) * 1000 + pick([0, 2, 5, 1]), a = R(150, 1900); return N(`${b} − ${a} = ?`, b - a, [noBorrow(b, a), b - a + 10, b - a - 10, b - a + 100], `${b} − ${a} = ${b - a}. Comprueba: ${b - a} + ${a} = ${b}.`, 'Si arriba hay ceros, pide prestado a la cifra de la izquierda.'); },
  Q('Para comprobar una resta, sumamos…', 'el resultado y el número que hemos restado', ['los dos primeros números', 'solo las cifras de las unidades', 'el número más grande y el más pequeño'], 'Si 7 215 − 3 458 = 3 757, entonces 3 757 + 3 458 debe dar 7 215.', 'La suma es la operación contraria.')
], 'Sumar y restar');
A('mat', 0, [
  () => { let b10, b5, m2, m1; do { b10 = R(0, 3); b5 = R(0, 2); m2 = R(0, 3); m1 = R(0, 4); } while ([b10, b5, m2, m1].filter(x => x > 0).length < 3); const tot = b10 * 10 + b5 * 5 + m2 * 2 + m1, partes = [[b10, 'billete', 'billetes', 10], [b5, 'billete', 'billetes', 5], [m2, 'moneda', 'monedas', 2], [m1, 'moneda', 'monedas', 1]].filter(p => p[0] > 0), txt = partes.map(p => `${p[0]} ${p[0] == 1 ? p[1] : p[2]} de ${p[3]} €`), lista = txt.slice(0, -1).join(', ') + ' y ' + txt[txt.length - 1]; return N(`Tienes ${lista}. ¿Cuánto dinero tienes en total (en euros)?`, tot, [tot + 1, tot - 1, tot + 5, tot - 2], `${partes.map(p => p[0] + ' × ' + p[3]).join(' + ')} = ${tot} €.`, 'Calcula cuánto vale cada grupo y súmalos.'); }
], 'Sumar y restar');
A('mat', 1, [
  () => { const n = pick(NOMBRES), [o, g] = pick([['cromos', 'Cuántos'], ['pegatinas', 'Cuántas'], ['canicas', 'Cuántas'], ['cuentos', 'Cuántos']]); let a, b; do { a = R(120, 780); b = R(110, 560); } while (!carries(a, b) || a + b > 1500); return N(`${n} tiene ${a} ${o} y su amiga le regala ${b} más. ¿${g} ${o} tiene ahora?`, a + b, [a + b + 10, a + b - 10, a + b + 100, a - b], `${a} + ${b} = ${a + b}.`, 'Si le regalan, se suma.'); },
  () => { const n = pick(NOMBRES), [o, g] = pick([['cromos', 'Cuántos'], ['pegatinas', 'Cuántas'], ['canicas', 'Cuántas'], ['cuentos', 'Cuántos']]); let a, b; do { a = R(320, 980); b = R(110, a - 100); } while (!borrows(a, b)); return N(`${n} tenía ${a} ${o} y ha perdido ${b}. ¿${g} ${o} le quedan?`, a - b, [a - b + 10, a - b - 10, a + b, a - b + 100], `${a} − ${b} = ${a - b}.`, 'Si pierde, se resta.'); },
  () => { const n = pick(NOMBRES); const a = R(2, 5), p = R(2, 4), q = R(1, 3), pay = pick([20, 30, 50]), tot = a * p + q; return N(`${n} compra ${a} cuadernos de ${p} € y un lápiz de ${q} €. Paga con un billete de ${pay} €. ¿Cuánto le devuelven?`, pay - tot, [tot, pay - a * p, pay - tot + 1, pay - tot - 1], `${a} × ${p} + ${q} = ${tot} €; ${pay} − ${tot} = ${pay - tot} €.`, 'Primero calcula lo que cuesta todo; luego resta del billete.'); },
  Q('En un problema, los «datos» son…', 'los números e información que nos dan', ['la respuesta final', 'la operación terminada', 'los dibujos'], 'Los datos están en el enunciado: con ellos se resuelve el problema.', 'Lo que ya sabemos.'),
  () => { const k = pick([2, 3, 4, 5, 6, 7, 8, 9, 10]), s = k * R(1, 4), seq = [s, s + k, s + 2 * k, s + 3 * k, s + 4 * k], i = R(1, 3); return N(`Completa la serie: ${seq.map((x, j) => j == i ? '◻' : x).join(', ')}`, seq[i], [seq[i] + 1, seq[i] - 1, seq[i] + k, seq[i] - k], `La serie va de ${k} en ${k}: falta ${seq[i]}.`, 'Mira cuánto aumenta de un número al siguiente.'); }
], 'Problemas y lógica');
A('mat', 2, [
  () => { const g = R(2, 6), v = R(2, 5); return N(`En un corral hay ${g} gallinas y ${v} vacas. ¿Cuántas patas hay en total?`, g * 2 + v * 4, [g + v * 4, g * 4 + v * 2, (g + v) * 4, (g + v) * 2], `${g} × 2 + ${v} × 4 = ${g * 2 + v * 4} patas.`, 'Una gallina tiene 2 patas y una vaca, 4.'); },
  () => { const n = pick(NOMBRES), a = R(8, 19); return N(`${n} tiene el doble de canicas que su hermano. Si su hermano tiene ${a}, ¿cuántas tiene ${n}?`, a * 2, [a + 2, a * 3, a * 2 + 1, a * 2 - 2], `El doble de ${a} es ${a * 2}.`, 'El doble es multiplicar por 2.'); },
  () => { const a = R(2, 5), p = R(2, 6); const n = a * p; return N(`Hay ${n} alumnos y en cada mesa caben ${a}. ¿Cuántas mesas hacen falta?`, p, [p + 1, p - 1, n - a, n + a], `${n} ÷ ${a} = ${p} mesas.`, 'Reparte los alumnos entre las mesas: es una división.'); }
], 'Problemas y lógica');
A('mat', 0, [
  () => { const [pl, g, o, k] = pick([['ruedas', 'Cuántas', 'coches', 4], ['patas', 'Cuántas', 'gatos', 4], ['patas', 'Cuántas', 'arañas', 8], ['dedos', 'Cuántos', 'manos', 5], ['ruedas', 'Cuántas', 'bicicletas', 2], ['patas', 'Cuántas', 'hormigas', 6], ['patas', 'Cuántas', 'pájaros', 2]]), n = R(2, 9); return N(`¿${g} ${pl} tienen ${n} ${o}?`, n * k, [n + k, n * k + k, n * k - k, n * (k + 1)], `${n} × ${k} = ${n * k}.`, `Cada uno tiene ${k}: multiplica.`); },
  () => { const n = R(12, 49), t = pick([['doble', 2], ['triple', 3]]); return N(`¿Cuál es el ${t[0]} de ${n}?`, n * t[1], [n + t[1], n * t[1] + 10, n * t[1] - 10, n * (t[1] + 1)], `El ${t[0]} de ${n} es ${n} × ${t[1]} = ${n * t[1]}.`, `${t[0] == 'doble' ? 'El doble es × 2' : 'El triple es × 3'}.`); },
  Q('Para multiplicar un número por 100, añadimos…', 'dos ceros', ['un cero', 'tres ceros', 'cien'], '35 × 100 = 3 500: añadimos dos ceros.', '100 tiene dos ceros.')
], 'Multiplicar');
A('mat', 1, [
  () => { const a = R(3, 9), b = R(3, 9); return N(`${a} × ◻ = ${a * b}`, b, [b + 1, b - 1, a, b + 2], `${a} × ${b} = ${a * b}.`, `Piensa en la tabla del ${a}.`); },
  () => { const a = R(3, 9), b = R(3, 9); return N(`${a} × ${b} = ◻ × ${a}`, b, [a, a * b, b + 1, b - 1], `La propiedad conmutativa dice que ${a} × ${b} = ${b} × ${a}.`, 'Al cambiar el orden de los factores, el producto no cambia.'); },
  () => { const k = R(3, 9), s = [k, k * 2, k * 3, k * 4, k * 5], i = R(2, 4); return N(`Completa la tabla del ${k}: ${s.map((x, j) => j == i ? '◻' : x).join(', ')}`, s[i], [s[i] + 1, s[i] - 1, s[i] + k, s[i] - k], `Va de ${k} en ${k}.`, `Es la tabla del ${k}.`); },
  Q('En 6 × 4 = 24, los números 6 y 4 se llaman…', 'factores', ['sumandos', 'dividendos', 'cocientes'], 'Los números que se multiplican son los factores; el resultado es el producto.', 'Se multiplican.'),
  () => { const a = R(2, 9), p = pick([10, 100, 1000]); return N(`${a * p} = ${a} × ◻`, p, [p / 10, p * 10, a], `${a} × ${p} = ${a * p}.`, 'Cuenta los ceros.'); }
], 'Multiplicar');
A('mat', 2, [
  () => { let a, b; do { a = R(120, 480); b = R(3, 9); } while (digs(a).every(d => d * b < 10)); return N(`${a} × ${b} = ?`, a * b, [a * b + 10, a * b - 10, a * b + 100, a * b - b], `${a} × ${b} = ${a * b}. Multiplica cada cifra, de derecha a izquierda, y suma lo que te llevas.`, 'Empieza por las unidades y suma las llevadas.'); }
], 'Multiplicar');
A('mat', 0, [
  () => { const o = pick(['galletas', 'caramelos', 'pegatinas', 'cromos']), k = R(2, 6), c = R(2, 9); return N(`Repartimos ${k * c} ${o} entre ${k} amigos, a partes iguales. ¿Cuántas le tocan a cada uno?`, c, [c + 1, c - 1, k, k * c - k], `${k * c} ÷ ${k} = ${c}.`, 'Repartir es dividir.'); },
  () => { const f = pick([['una mitad', 2], ['un tercio', 3], ['un cuarto', 4]]); return Q(`Una tarta se parte en ${f[1]} trozos iguales y comes uno. ¿Qué fracción de la tarta has comido?`, f[0], ['una mitad', 'un tercio', 'un cuarto'], `Un trozo de ${f[1]} iguales es ${f[0]}.`, 'El número de trozos iguales te dice la fracción.'); }
], 'Dividir y fracciones');
A('mat', 1, [
  () => { const d = R(3, 9), c = R(3, 9), ex = Math.random() < .5, r = ex ? 0 : R(1, d - 1), n = d * c + r; return Q(`La división ${n} ÷ ${d}, ¿es exacta o inexacta?`, ex ? 'exacta' : 'inexacta', ['exacta', 'inexacta'], `${n} = ${d} × ${c}${r ? ' + ' + r : ''}. ${ex ? 'No sobra nada: es exacta.' : 'Sobra ' + r + ': es inexacta.'}`, 'Exacta = resto 0 · inexacta = sobra algo.'); },
  () => { const d = R(2, 9), c = R(2, 9); return N(`◻ ÷ ${d} = ${c}`, d * c, [d + c, d * c + d, d * c - d, c], `${d * c} ÷ ${d} = ${c}, porque ${d} × ${c} = ${d * c}.`, 'Usa la multiplicación: ¿qué número dividido entre ' + d + ' da ' + c + '?'); }
], 'Dividir y fracciones');
A('mat', 2, [
  () => { const d = R(2, 6), c = R(12, 99), r = R(0, d - 1), n = d * c + r; return N(`${n} ÷ ${d}: ¿cuál es el cociente?`, c, [c + 1, c - 1, c + 10, r + d], `${n} = ${d} × ${c} + ${r}: el cociente es ${c}.`, 'Divide de izquierda a derecha, cifra a cifra.'); },
  Q('La prueba de la división es…', 'divisor × cociente + resto = dividendo', ['dividendo + divisor = cociente', 'cociente − resto = divisor', 'divisor + resto = dividendo'], 'Por ejemplo, 17 ÷ 5: 5 × 3 + 2 = 17.', 'Multiplicas y sumas lo que sobra.')
], 'Dividir y fracciones');

/* ============================= NATURALES ============================= */
A('nat', 0, [
  () => { const [u, i] = pick([['ver cosas muy pequeñas', 'la lupa'], ['medir la temperatura', 'el termómetro'], ['pesar objetos', 'la balanza'], ['medir un líquido', 'la probeta'], ['medir una longitud', 'la regla']]); return Q(`¿Qué instrumento usamos para ${u}?`, i, ['la lupa', 'el termómetro', 'la balanza', 'la probeta', 'la regla'].filter(x => x != i), `Para ${u} se usa ${i}.`, 'Piensa para qué sirve cada herramienta.'); },
  Q('Antes de empezar un experimento tenemos que…', 'leer los pasos y seguir las normas de seguridad', ['empezar sin mirar', 'probar con la boca', 'correr por el laboratorio'], 'La seguridad es lo primero en un experimento.', 'Seguridad primero.')
], 'Método científico');
A('nat', 1, [
  Q('Después de formular una hipótesis, el siguiente paso es…', 'hacer un experimento para comprobarla', ['olvidarla', 'sacar las conclusiones sin probar nada', 'preguntar a un compañero'], 'La hipótesis se comprueba con un experimento.', 'Hay que probarla.'),
  Q('Un científico anota en una tabla lo que va viendo en el experimento. ¿Qué está haciendo?', 'recogiendo datos', ['inventando la hipótesis', 'dibujando un robot', 'haciendo la conclusión'], 'Anotar lo que ocurre es recoger datos.', 'Anotar = apuntar.'),
  Q('Para lavarse las manos, los pasos son: mojar, poner jabón, frotar y aclarar. ¿Cuál va el primero?', 'mojar las manos', ['aclarar', 'frotar', 'secar'], 'Un algoritmo tiene los pasos en orden: primero mojar.', 'Piensa en el orden lógico.')
], 'Método científico');
A('nat', 2, [
  Q('Si el resultado de un experimento no confirma mi hipótesis, lo mejor es…', 'buscar qué ha pasado y probar otra idea', ['esconder el resultado', 'cambiar los datos', 'dejarlo para siempre'], 'Equivocarse también enseña: los científicos prueban otra hipótesis.', 'Los científicos aprenden de los errores.')
], 'Método científico');
A('nat', 0, [
  () => { const v = pick(['un gato', 'una rosa', 'un pez', 'un pino', 'una abeja', 'una lombriz', 'un roble', 'una araña']), i = pickN(['una piedra', 'un libro', 'el agua', 'una mesa', 'un juguete', 'una nube', 'la arena', 'un lápiz'], 3), vivo = Math.random() < .5; return vivo ? Q('¿Cuál de estas cosas es un ser vivo?', v, i, `${v} nace, crece y se reproduce: es un ser vivo.`, 'Los seres vivos nacen, crecen y se reproducen.') : Q('¿Cuál de estas cosas es un ser inerte?', i[0], pickN(['un gato', 'una rosa', 'un pez', 'un pino', 'una abeja'], 3), `${i[0]} no nace ni crece ni se reproduce: es inerte.`, 'Los seres inertes no nacen ni crecen.'); },
  Q('Los seres vivos nacen, crecen, se reproducen y…', 'mueren', ['vuelan', 'se congelan', 'se disuelven'], 'El ciclo de la vida: nacer, crecer, reproducirse y morir.', 'Es el final del ciclo.'),
  Q('Todos los seres vivos necesitan para vivir…', 'alimento, agua y aire', ['solo luz', 'solo agua', 'solo comida'], 'Sin alimento, agua y aire no pueden vivir.', 'Lo básico para vivir.')
], 'Seres vivos');
A('nat', 1, [
  () => { const [t, f] = pick([['Un gato bebe agua', 'nutrición'], ['Una planta fabrica su alimento con la luz', 'nutrición'], ['Una gallina pone huevos', 'reproducción'], ['Un girasol gira hacia el sol', 'relación'], ['Un niño aparta la mano de algo caliente', 'relación'], ['Una planta da frutos con semillas', 'reproducción'], ['Una rana salta al ver una serpiente', 'relación'], ['Una cría nace de su madre', 'reproducción']]); return Q(`«${t}». ¿Qué función vital es?`, f, ['nutrición', 'relación', 'reproducción'], `${t}: es la función de ${f}.`, 'Nutrición = alimentarse · relación = reaccionar al entorno · reproducción = tener descendientes.'); },
  Q('La función de nutrición consiste en…', 'tomar alimento y obtener energía', ['reaccionar a los sonidos', 'tener descendientes', 'dormir'], 'Los seres vivos se nutren para tener energía.', 'Alimentarse.'),
  Q('La función de reproducción sirve para…', 'tener descendientes', ['tomar alimento', 'moverse', 'ver y oír'], 'Reproducirse es tener crías o nuevas plantas.', 'Se trata de tener hijos o nuevas plantas.')
], 'Seres vivos');
A('nat', 1, [
  () => { const [p, f] = pick([['la raíz', 'absorber agua y sales del suelo'], ['el tallo', 'sostener la planta y llevar el agua a las hojas'], ['las hojas', 'fabricar el alimento con la luz'], ['la flor', 'formar los frutos con las semillas (la reproducción)']]); const o = ['absorber agua y sales del suelo', 'sostener la planta y llevar el agua a las hojas', 'fabricar el alimento con la luz', 'formar los frutos con las semillas (la reproducción)'].filter(x => x != f); return Q(`¿Cuál es la función de ${p}?`, f, o, `La función de ${p} es ${f}.`, 'Piensa en el trabajo de cada parte de la planta.'); },
  Q('La fotosíntesis ocurre sobre todo en…', 'las hojas', ['las raíces', 'el fruto', 'la semilla'], 'En las hojas, con la luz, se fabrica el alimento.', 'Son verdes y reciben la luz.'),
  Q('Una semilla que cae en buena tierra, con agua y calor, empieza a…', 'germinar', ['pudrirse siempre', 'volar', 'florecer al instante'], 'Germinar es cuando la semilla empieza a crecer.', 'De la semilla sale una plantita.'),
  () => { const [x, c] = pick([['el pino', 'árbol'], ['el roble', 'árbol'], ['el rosal', 'arbusto'], ['el romero', 'arbusto'], ['el trigo', 'hierba'], ['la margarita', 'hierba']]); return Q(`¿Qué tipo de planta es ${x}?`, c, ['árbol', 'arbusto', 'hierba'], `${x[0].toUpperCase() + x.slice(1)} es ${c == 'árbol' ? 'un árbol' : c == 'arbusto' ? 'un arbusto' : 'una hierba'}.`, 'Árbol = un tronco · arbusto = varias ramas desde abajo · hierba = tallo blando.'); }
], 'Plantas');
A('nat', 0, [
  Q('Una planta necesita para vivir…', 'agua, luz, aire y tierra', ['solo oscuridad', 'azúcar y sal', 'refrescos'], 'Con agua, luz, aire y tierra, la planta crece.', 'Piensa en lo que le damos a una maceta.'),
  Q('Si una planta no recibe luz durante muchos días…', 'se pone débil y amarilla', ['crece más fuerte', 'se llena de flores', 'se vuelve de colores'], 'Sin luz no puede hacer la fotosíntesis.', 'Necesita luz para fabricar su alimento.')
], 'Plantas');
A('nat', 2, [
  Q('¿Qué gas desprenden las plantas al hacer la fotosíntesis?', 'oxígeno', ['humo', 'nitrógeno', 'ninguno'], 'Las plantas fabrican alimento y sueltan oxígeno, que respiramos.', 'Es el gas que respiramos.'),
  Q('¿Cuál de estas plantas NO tiene flores?', 'el helecho', ['el rosal', 'el girasol', 'el manzano'], 'Los helechos no tienen flores ni semillas.', 'Se reproduce de otra manera.'),
  Q('Los árboles de hoja caduca…', 'pierden las hojas en otoño', ['no tienen hojas', 'nunca pierden las hojas', 'solo tienen flores'], 'Caduca = se cae. Los perennes mantienen las hojas todo el año.', 'Caduca = que se cae.'),
  Q('Para germinar, una semilla necesita…', 'agua, aire y calor', ['solo luz', 'sal y azúcar', 'viento fuerte'], 'Con agua, aire y una temperatura adecuada, la semilla germina.', 'No hace falta ni luz ni tierra al principio.'),
  Q('El polen que pasa de una flor a otra permite…', 'que se formen frutos y semillas', ['que las hojas sean verdes', 'que la raíz crezca', 'que haya sombra'], 'Es la polinización: sin ella no se forman los frutos.', 'Las flores se reproducen así.')
], 'Plantas');
A('nat', 0, [
  () => { const b = pickN(['cerrar el grifo mientras te lavas los dientes', 'reciclar el papel', 'apagar las luces que no usas', 'ir al cole andando'], 1)[0], m = pickN(['dejar el grifo abierto', 'tirar basura al suelo', 'arrancar flores del campo', 'encender fuego en el bosque'], 3); return Q('¿Cuál de estas acciones cuida la naturaleza?', b, m, `${b[0].toUpperCase() + b.slice(1)} ayuda a cuidar el planeta.`, 'Piensa en lo que no daña ni gasta de más.'); }
], 'Animales y entorno');

/* ============================== SOCIALES ============================== */
A('soc', 0, [
  Q('El Sol es…', 'una estrella', ['un planeta', 'un satélite', 'un cometa'], 'El Sol es una estrella: da luz y calor.', 'Brilla con luz propia.'),
  Q('La Luna es…', 'el satélite de la Tierra', ['una estrella', 'un planeta', 'el Sol de noche'], 'La Luna gira alrededor de la Tierra.', 'Gira alrededor de nuestro planeta.'),
  Q('Vivimos en un planeta llamado…', 'Tierra', ['Marte', 'Luna', 'Sol'], 'La Tierra es nuestro planeta.', 'Es donde estamos ahora.'),
  () => { const [m, e] = pick([['enero', 'invierno'], ['febrero', 'invierno'], ['abril', 'primavera'], ['mayo', 'primavera'], ['julio', 'verano'], ['agosto', 'verano'], ['octubre', 'otoño'], ['noviembre', 'otoño']]); return Q(`En España, ¿en qué estación está el mes de ${m}?`, e, ['primavera', 'verano', 'otoño', 'invierno'], `${m[0].toUpperCase() + m.slice(1)} es un mes de ${e}.`, 'Piensa en el tiempo que hace en ese mes.'); }
], 'La Tierra y el tiempo');
A('soc', 1, [
  Q('La Tierra tarda en girar sobre sí misma…', 'un día (24 horas)', ['un año', 'un mes', 'una hora'], 'La rotación dura 24 horas.', 'Es lo que dura un día.'),
  Q('Cuando en España es de día, en el otro lado de la Tierra es…', 'de noche', ['también de día', 'invierno', 'otoño'], 'Solo la mitad de la Tierra recibe luz del Sol a la vez.', 'Una mitad de la Tierra mira al Sol y la otra no.'),
  Q('¿En qué estación son más largas las noches?', 'invierno', ['verano', 'primavera', 'ninguna'], 'En invierno los días son cortos y las noches largas.', 'Es la estación más fría.'),
  Q('En verano los días son…', 'más largos y hace más calor', ['más cortos y hace frío', 'iguales que en invierno', 'siempre nublados'], 'En verano hay más horas de sol y hace más calor.', 'Anochece más tarde.'),
  Q('Un año normal tiene…', '365 días', ['300 días', '12 días', '30 días'], 'La Tierra tarda 365 días en dar la vuelta al Sol.', 'Casi 12 meses.')
], 'La Tierra y el tiempo');
A('soc', 2, [
  Q('Un año bisiesto tiene…', '366 días', ['365 días', '364 días', '400 días'], 'Cada cuatro años febrero tiene un día más: 29.', 'Un día más que el año normal.')
], 'La Tierra y el tiempo');
A('soc', 0, [
  Q('Los cuatro puntos cardinales son…', 'norte, sur, este y oeste', ['arriba, abajo, izquierda y derecha', 'rojo, azul, verde y amarillo', 'norte, centro, este y fuera'], 'Con los puntos cardinales nos orientamos.', 'Norte, sur, este y oeste.'),
  () => { const [a, b] = pick([['norte', 'sur'], ['sur', 'norte'], ['este', 'oeste'], ['oeste', 'este']]); return Q(`¿Cuál es el punto cardinal opuesto al ${a}?`, b, ['norte', 'sur', 'este', 'oeste'], `El opuesto al ${a} es el ${b}.`, 'Norte↔sur · este↔oeste.'); },
  Q('En un mapa físico, el color azul representa…', 'el agua: mares y ríos', ['las ciudades', 'las fronteras', 'las carreteras'], 'El azul marca el agua.', 'Piensa en el mar.')
], 'Mapas y orientación');
A('soc', 1, [
  Q('En un mapa, la leyenda sirve para…', 'explicar qué significan los signos y los colores', ['dibujar las montañas', 'medir el tiempo', 'adivinar el norte'], 'La leyenda es la «clave» del mapa.', 'Explica los dibujos.'),
  Q('En un mapa político, las líneas que separan países son…', 'las fronteras', ['los ríos', 'las carreteras', 'las montañas'], 'Las fronteras son los límites entre países.', 'Separan unos países de otros.'),
  Q('La rosa de los vientos es un dibujo que…', 'señala los puntos cardinales', ['dice qué tiempo hace', 'mide las montañas', 'cuenta los días'], 'Sirve para orientarse en el mapa.', 'Muestra norte, sur, este y oeste.'),
  Q('Un plano representa un lugar visto desde…', 'arriba', ['abajo', 'un lado', 'dentro del mar'], 'En un plano vemos las calles y los edificios desde arriba.', 'Como si volaras sobre él.'),
  Q('En el plano de un colegio, ¿qué verías?', 'las aulas, los pasillos y las puertas', ['las montañas de España', 'los océanos', 'las estrellas'], 'Un plano muestra un lugar pequeño con detalle.', 'Es un lugar pequeño.')
], 'Mapas y orientación');
A('soc', 2, [
  Q('Si miras al norte, tu mano derecha señala hacia el…', 'este', ['oeste', 'sur', 'norte'], 'Mirando al norte: derecha = este · izquierda = oeste · espalda = sur.', 'El sol sale por la derecha si miras al norte.')
], 'Mapas y orientación');
A('soc', 0, [
  () => { const [c, i] = pick([['playa', 'montaña'], ['acantilado', 'llanura'], ['faro', 'meseta'], ['golfo', 'valle']]), costa = Math.random() < .5; return costa ? Q('¿Cuál de estos elementos es típico de un paisaje de costa?', c, pickN(['montaña', 'llanura', 'meseta', 'valle'], 3), `${c[0].toUpperCase() + c.slice(1)}: es de costa, está junto al mar.`, 'La costa es donde la tierra se encuentra con el mar.') : Q('¿Cuál de estos elementos es típico de un paisaje de interior?', i, pickN(['playa', 'acantilado', 'faro', 'golfo'], 3), `${i[0].toUpperCase() + i.slice(1)}: es de interior, lejos del mar.`, 'El interior está lejos del mar.'); },
  Q('Las tres R para cuidar el planeta son…', 'reducir, reutilizar y reciclar', ['reír, reñir y rezar', 'rápido, rojo y raro', 'romper, rascar y regar'], 'Reducir lo que gastamos, reutilizar las cosas y reciclar.', 'Gastar menos, reutilizar y reciclar.')
], 'Paisajes y relieve');
A('soc', 1, [
  Q('El lugar donde nace un río se llama…', 'nacimiento', ['desembocadura', 'afluente', 'valle'], 'Los ríos nacen en las montañas y bajan hasta el mar.', 'Nace = nacimiento.'),
  Q('La desembocadura de un río es…', 'donde termina y se une al mar', ['donde nace', 'un río pequeño', 'una montaña'], 'Desembocar es llegar al mar.', 'Es el final del río.'),
  Q('La península Ibérica la comparten España y…', 'Portugal', ['Francia', 'Italia', 'Marruecos'], 'En la península Ibérica están España y Portugal.', 'Es el país vecino del oeste.'),
  Q('El mar que baña la costa este de España, por Cataluña y la Comunidad Valenciana, es…', 'el Mediterráneo', ['el Cantábrico', 'el Atlántico', 'el Mar Rojo'], 'En el este de España está el mar Mediterráneo.', 'Es el mar de las Baleares.'),
  Q('El mar Cantábrico baña el…', 'norte de España', ['sur de España', 'este de España', 'centro de España'], 'El Cantábrico está al norte, junto a Asturias y Cantabria.', 'Su nombre viene de Cantabria.'),
  Q('Las islas Canarias están en el océano…', 'Atlántico', ['Pacífico', 'Índico', 'Mediterráneo'], 'Canarias está en el Atlántico, frente a África.', 'Está al oeste de España.'),
  Q('La Comunidad de Madrid, ¿tiene costa?', 'no, es de interior', ['sí, en el Mediterráneo', 'sí, en el Atlántico', 'sí, en el Cantábrico'], 'Madrid está en el centro de la península, lejos del mar.', 'Está en el centro.'),
  Q('El río que pasa por la ciudad de Madrid es el…', 'Manzanares', ['Ebro', 'Guadalquivir', 'Tajo'], 'El Manzanares atraviesa Madrid.', 'Es un río pequeño.'),
  () => { const [d, t] = pick([['una península', 'una porción de tierra rodeada de agua por casi todos los lados'], ['un cabo', 'una parte de tierra que entra en el mar'], ['una bahía', 'una entrada del mar en la costa'], ['una llanura', 'un terreno llano'], ['una meseta', 'una llanura elevada'], ['un valle', 'un terreno hundido entre montañas']]); const o = ['una porción de tierra rodeada de agua por casi todos los lados', 'una parte de tierra que entra en el mar', 'una entrada del mar en la costa', 'un terreno llano', 'una llanura elevada', 'un terreno hundido entre montañas'].filter(x => x != t); return Q(`${d[0].toUpperCase() + d.slice(1)} es…`, t, pickN(o, 3), `${d[0].toUpperCase() + d.slice(1)} es ${t}.`, 'Piensa en cómo es ese relieve.'); }
], 'Paisajes y relieve');
A('soc', 2, [
  Q('El Mulhacén, el pico más alto de la península Ibérica, está en la sierra…', 'Nevada', ['de Guadarrama', 'de Gredos', 'de Aitana'], 'El Mulhacén está en Sierra Nevada, en Granada.', 'Su nombre dice que allí nieva.'),
  Q('Un afluente es…', 'un río que desemboca en otro río', ['un río que nace en el mar', 'un lago', 'una montaña'], 'Los afluentes llevan su agua a otro río más grande.', 'Afluir = llegar.'),
  Q('El río Ebro pasa por Zaragoza y desemboca en el…', 'Mediterráneo', ['Atlántico', 'Cantábrico', 'Mar Muerto'], 'El Ebro desemboca en el Mediterráneo, formando un delta.', 'Va hacia el este.'),
  Q('El río Guadalquivir pasa por la ciudad de…', 'Sevilla', ['Zaragoza', 'Toledo', 'Santander'], 'El Guadalquivir cruza Andalucía y Sevilla.', 'Es un río del sur.'),
  Q('El río Tajo pasa por la ciudad de…', 'Toledo', ['Sevilla', 'Zaragoza', 'Bilbao'], 'El Tajo rodea la ciudad de Toledo.', 'Es una ciudad cercana a Madrid.')
], 'Paisajes y relieve');

/* --- más Naturales y Sociales (bancos más cortos) --- */
A('nat', 0, [
  () => { const [a, l] = pick([['un pez', 'en el agua (río, mar o lago)'], ['un camello', 'en el desierto'], ['un mono', 'en la selva'], ['una vaca', 'en el campo o en una granja'], ['un oso polar', 'en las zonas heladas del Polo Norte'], ['un águila', 'en las montañas']]); const o = ['en el agua (río, mar o lago)', 'en el desierto', 'en la selva', 'en el campo o en una granja', 'en las zonas heladas del Polo Norte', 'en las montañas'].filter(x => x != l); return Q(`¿Dónde vive normalmente ${a}?`, l, pickN(o, 3), `${a[0].toUpperCase() + a.slice(1)} vive ${l}.`, 'Piensa en el sitio donde encuentra comida y refugio.'); },
  Q('Un animal necesita para vivir…', 'alimento, agua, aire y un lugar donde vivir', ['solo juguetes', 'solo luz', 'solo alimento'], 'Los animales necesitan alimento, agua, aire y un refugio.', 'Es lo básico para cualquier ser vivo.'),
  Q('Cuidamos a los animales cuando…', 'les damos agua y comida y no les hacemos daño', ['los dejamos solos mucho tiempo', 'les damos golpes', 'los soltamos en la calle'], 'Cuidar es atender sus necesidades y respetarlos.', 'Se trata de respeto y cuidado.')
], 'Animales y entorno');
A('nat', 1, [
  Q('Los animales, a diferencia de las plantas…', 'se desplazan y se alimentan de otros seres vivos', ['fabrican su alimento con la luz', 'tienen raíces', 'no necesitan agua'], 'Los animales no fabrican su alimento: comen plantas u otros animales, y muchos se mueven de un sitio a otro.', 'Las plantas fabrican su propio alimento.')
], 'Animales y entorno');
A('nat', 0, [
  () => { const [o, s] = pick([['ver', 'los ojos'], ['oír', 'las orejas'], ['oler', 'la nariz'], ['saborear', 'la lengua'], ['tocar', 'la piel']]); return Q(`¿Con qué parte del cuerpo podemos ${o}?`, s, ['los ojos', 'las orejas', 'la nariz', 'la lengua', 'la piel'].filter(x => x != s), `Para ${o} usamos ${s}.`, 'Cada sentido tiene su órgano.'); }
], 'Seres vivos');
A('nat', 1, [
  () => { const [c, p] = pick([['la zanahoria', 'la raíz'], ['la lechuga', 'las hojas'], ['la manzana', 'el fruto'], ['el brócoli', 'la flor'], ['las lentejas', 'las semillas'], ['el tomate', 'el fruto'], ['las espinacas', 'las hojas']]); return Q(`Cuando comemos ${c}, ¿qué parte de la planta estamos comiendo?`, p, ['la raíz', 'las hojas', 'el fruto', 'la flor', 'las semillas'].filter(x => x != p), `${c[0].toUpperCase() + c.slice(1)}: comemos ${p}.`, 'Piensa en cómo es la planta de la que viene.'); }
], 'Plantas');
A('nat', 2, [
  Q('Quieres programar un robot para que dibuje un cuadrado: «avanzar y girar a la derecha». ¿Cuántas veces hay que repetirlo?', '4', ['2', '3', '5'], 'Un cuadrado tiene 4 lados iguales: se repite 4 veces.', 'Cuenta los lados.')
], 'Método científico');

A('soc', 0, [
  () => { const [h, e] = pick([['las hojas de los árboles caen', 'otoño'], ['los árboles florecen', 'primavera'], ['hace más calor y es época de vacaciones', 'verano'], ['hace más frío y puede nevar', 'invierno']]); return Q(`¿En qué estación del año ${h}?`, e, ['primavera', 'verano', 'otoño', 'invierno'], `Cuando ${h}, estamos en ${e}.`, 'Piensa en cómo cambia la naturaleza a lo largo del año.'); },
  Q('Un día tiene…', '24 horas', ['12 horas', '60 horas', '7 horas'], 'La Tierra tarda 24 horas en girar sobre sí misma.', 'Es lo que dura un día completo.'),
  Q('En los polos hace…', 'mucho frío', ['mucho calor', 'una temperatura suave', 'siempre llueve'], 'Los polos están lejos del ecuador y reciben poca luz solar.', 'Allí hay hielo.'),
  Q('¿En qué continente está España?', 'Europa', ['África', 'Asia', 'América'], 'España está en el sur de Europa.', 'Es nuestro continente.'),
  Q('¿Cuál de estos es un continente?', 'Asia', ['Madrid', 'Atlántico', 'Pirineos'], 'Asia es el mayor continente.', 'Un continente es una gran extensión de tierra.')
], 'La Tierra y el tiempo');
A('soc', 1, [
  Q('España está en el hemisferio…', 'norte', ['sur', 'este', 'oeste'], 'España está al norte del ecuador.', 'Está por encima del ecuador.'),
  Q('Cerca del ecuador, el clima es…', 'caluroso', ['helado', 'siempre nevado', 'sin sol'], 'El ecuador recibe mucha luz del Sol.', 'Allí da el Sol de lleno.'),
  Q('El océano más grande de la Tierra es el…', 'Pacífico', ['Atlántico', 'Mediterráneo', 'Cantábrico'], 'El Pacífico es el océano más extenso.', 'Su nombre significa «tranquilo».'),
  Q('Un mapamundi es un mapa que muestra…', 'toda la superficie de la Tierra', ['solo una ciudad', 'solo un colegio', 'solo España'], 'Mapamundi significa «mapa del mundo».', 'Mundi = mundo.')
], 'Mapas y orientación');
A('soc', 1, [
  Q('Un parque natural sirve para…', 'proteger la naturaleza', ['construir fábricas', 'talar árboles', 'tirar basura'], 'En los parques naturales se cuida la vegetación y los animales.', 'Protege los paisajes.'),
  Q('Muchos incendios forestales los provocan…', 'las personas por descuido', ['los osos', 'las nubes', 'los ríos'], 'Apagar bien una hoguera o no tirar colillas ayuda a evitarlos.', 'Piensa en una colilla o una hoguera.'),
  Q('La Comunidad de Madrid está en una gran llanura elevada llamada…', 'la Meseta', ['los Pirineos', 'el Cantábrico', 'el Mediterráneo'], 'Madrid está en el centro de la península, sobre la Meseta.', 'Es una llanura a gran altura, en el centro.')
], 'Paisajes y relieve');

/* ============================== INGLÉS ============================== */
const DIAS = [['Monday', 'lunes'], ['Tuesday', 'martes'], ['Wednesday', 'miércoles'], ['Thursday', 'jueves'], ['Friday', 'viernes'], ['Saturday', 'sábado'], ['Sunday', 'domingo']];
const NUMS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
A('ing', 0, [
  () => { const i = R(0, 6), [en, es] = DIAS[i], o = DIAS.filter((_, k) => k != i); return Math.random() < .5 ? Q(`¿Cómo se dice «${es}» en inglés?`, en, pickN(o, 3).map(x => x[0]), `«${es}» se dice «${en}».`, 'Es un día de la semana.') : Q(`¿Qué significa «${en}»?`, es, pickN(o, 3).map(x => x[1]), `«${en}» significa «${es}».`, 'Es un día de la semana.'); },
  () => { const i = R(0, 11), [n] = [NUMS[i]]; return Q(`¿Cómo se dice «${i + 1}» en inglés?`, n, pickN(NUMS.filter(x => x != n), 3), `${i + 1} se dice «${n}».`, 'Cuenta en inglés: one, two, three…'); },
  () => { const [b, c] = pick([['a banana', 'yellow'], ['the grass', 'green'], ['the sky', 'blue'], ['the snow', 'white'], ['a tomato', 'red'], ['an elephant', 'grey'], ['a carrot', 'orange']]); return Q(`What colour is ${b}?`, c, pickN(['yellow', 'green', 'blue', 'white', 'red', 'grey', 'orange', 'pink'].filter(x => x != c), 3), `${b[0].toUpperCase() + b.slice(1)} is ${c}.`, 'Piensa en el color de esa cosa.'); },
  () => { const [en, es] = pick([['head', 'cabeza'], ['arm', 'brazo'], ['leg', 'pierna'], ['hand', 'mano'], ['foot', 'pie'], ['eye', 'ojo'], ['nose', 'nariz'], ['mouth', 'boca'], ['ear', 'oreja']]); const o = ['cabeza', 'brazo', 'pierna', 'mano', 'pie', 'ojo', 'nariz', 'boca', 'oreja'].filter(x => x != es); return Q(`¿Qué significa «${en}»?`, es, pickN(o, 3), `«${en}» significa «${es}».`, 'Es una parte del cuerpo.'); },
  Q('Which animal can fly?', 'a parrot', ['an elephant', 'a lion', 'a zebra'], 'A parrot (un loro) has got wings and can fly.', 'Piensa en el que tiene alas.'),
  Q('How many legs has a bird got?', 'two', ['four', 'six', 'eight'], 'A bird has got two legs.', 'Dos patas.')
], 'Vocabulario');
A('ing', 1, [
  () => { const i = R(0, 6), n = DIAS[(i + 1) % 7][0]; return Q(`What day comes after ${DIAS[i][0]}?`, n, pickN(DIAS.filter(x => x[0] != n && x[0] != DIAS[i][0]), 3).map(x => x[0]), `After ${DIAS[i][0]} comes ${n}.`, 'Recuerda el orden de la semana.'); },
  () => { const [en, es] = pick([['fur', 'pelo'], ['mane', 'melena'], ['stripes', 'rayas'], ['spots', 'manchas'], ['claws', 'garras'], ['teeth', 'dientes'], ['horn', 'cuerno'], ['neck', 'cuello'], ['legs', 'patas'], ['ears', 'orejas']]); const o = ['pelo', 'melena', 'rayas', 'manchas', 'garras', 'dientes', 'cuerno', 'cuello', 'patas', 'orejas'].filter(x => x != es); return Q(`¿Qué significa «${en}»?`, es, pickN(o, 3), `«${en}» significa «${es}».`, 'Es una parte del cuerpo de un animal.'); },
  () => { const [d, a] = pick([['a long neck and spots', 'a giraffe'], ['a trunk and big ears', 'an elephant'], ['a mane and a long tail', 'a lion'], ['black and white stripes', 'a zebra'], ['scales and no legs', 'a snake'], ['feathers, a beak and wings', 'a parrot'], ['scales, a long tail and big teeth', 'a crocodile'], ['orange and black stripes', 'a tiger']]); const o = ['a giraffe', 'an elephant', 'a lion', 'a zebra', 'a snake', 'a parrot', 'a crocodile', 'a tiger'].filter(x => x != a); return Q(`It’s got ${d}. What is it?`, a, pickN(o, 3), `With ${d} it’s ${a}.`, 'Piensa qué animal tiene esas partes.'); },
  () => { const [w, o] = pick([['elephant', ['elefant', 'elephent', 'elefent']], ['giraffe', ['jiraffe', 'girafe', 'giraff']], ['crocodile', ['crocodil', 'crocodyle', 'cocodrile']], ['monkey', ['monkei', 'monky', 'munkey']], ['parrot', ['parot', 'parrott', 'parrut']], ['snake', ['snaik', 'snak', 'snaque']], ['zebra', ['sebra', 'zebre', 'zebrah']]]); return Q('¿Cuál de estas palabras está bien escrita en inglés?', w, o, `Se escribe «${w}».`, 'Fíjate letra por letra.'); },
  Q('Where do you swim?', 'in the swimming pool', ['in the kitchen', 'in the library', 'in the bedroom'], 'We swim in the swimming pool (la piscina).', 'Es un lugar con agua.'),
  Q('How many legs has a spider got?', 'eight', ['six', 'four', 'ten'], 'A spider has got eight legs.', 'Es el doble de las patas de un gato.')
], 'Vocabulario');
A('ing', 1, [
  () => { const [en, es] = pick([['It’s got four legs.', 'Tiene cuatro patas.'], ['It hasn’t got wings.', 'No tiene alas.'], ['It’s got big ears.', 'Tiene orejas grandes.'], ['I play tennis on Monday.', 'Juego al tenis los lunes.'], ['I do judo on Wednesday.', 'Hago judo los miércoles.'], ['I go swimming on Friday.', 'Voy a nadar los viernes.']]); const o = ['Tiene cuatro patas.', 'No tiene alas.', 'Tiene orejas grandes.', 'Juego al tenis los lunes.', 'Hago judo los miércoles.', 'Voy a nadar los viernes.'].filter(x => x != es); return Q(`¿Qué significa «${en}»?`, es, pickN(o, 3), `«${en}» significa «${es}».`, 'Traduce frase a frase.'); },
  () => { const t = pick([['I', 'play', ['football', 'basketball', 'tennis', 'hockey', 'volleyball']], ['I', 'do', ['judo', 'karate', 'gymnastics', 'athletics']], ['I', 'go', ['swimming', 'cycling', 'skating']]]), sport = pick(t[2]), d = pick(DIAS)[0]; return Q(`I ___ ${sport} on ${d}.`, t[1], ['play', 'do', 'go', 'have'].filter(x => x != t[1]), `Se dice «${t[1]} ${sport}».`, 'Con juegos de pelota se usa play; con judo o gimnasia, do; con -ing, go.'); },
  () => { const [a, p, y] = pick([['a snake', 'legs', 0], ['an elephant', 'a trunk', 1], ['a fish', 'wings', 0], ['a parrot', 'feathers', 1], ['a lion', 'a mane', 1], ['a giraffe', 'a long neck', 1], ['a crocodile', 'scales', 1], ['a zebra', 'stripes', 1], ['a monkey', 'a tail', 1], ['an elephant', 'wings', 0]]); return Q(`Has ${a} got ${p}?`, y ? 'Yes, it has.' : 'No, it hasn’t.', ['Yes, it has.', 'No, it hasn’t.', 'Yes, it is.', 'No, it isn’t.'], `${a[0].toUpperCase() + a.slice(1)} ${y ? 'has' : 'hasn’t'} got ${p}.`, 'Pregunta con Has… got? → responde Yes, it has / No, it hasn’t.'); },
  Q('¿Qué frase está bien ordenada?', 'I play tennis on Monday.', ['I tennis play on Monday.', 'Play I tennis on Monday.', 'On tennis Monday I play.'], 'El orden en inglés: I (yo) + play (juego) + tennis + on Monday.', 'Sujeto, verbo, lo demás.')
], 'Gramática');
A('ing', 2, [
  Q('¿Qué frase es correcta?', 'It’s got a long tail.', ['It got a long tail.', 'It has a long got tail.', 'It’s a got long tail.'], '«It’s got» significa «tiene».', 'Usa «It’s got» + lo que tiene.')
], 'Gramática');
A('ing', 2, [
  Q('How many legs has an ant got?', 'six', ['four', 'eight', 'two'], 'An ant (una hormiga) is an insect: it has got six legs.', 'Los insectos tienen seis patas.')
], 'Vocabulario');
A('ing', 0, [
  () => { const [en, es] = pick([['Good morning', 'buenos días'], ['Good afternoon', 'buenas tardes'], ['Good night', 'buenas noches'], ['Goodbye', 'adiós'], ['Thank you', 'gracias'], ['Please', 'por favor']]); const o = ['buenos días', 'buenas tardes', 'buenas noches', 'adiós', 'gracias', 'por favor'].filter(x => x != es); return Q(`¿Qué significa «${en}»?`, es, pickN(o, 3), `«${en}» significa «${es}».`, 'Es un saludo o una frase de cortesía.'); },
  Q('¿Qué respuesta va con «Can you swim?»', 'Yes, I can.', ['Yes, I am.', 'Yes, I do.', 'No, I haven’t.'], 'Can you…? → Yes, I can / No, I can’t.', 'Can → can.'),
  Q('¿Qué respuesta va con «How are you?»', 'I’m fine, thanks.', ['I’m nine.', 'It’s blue.', 'My name’s Tom.'], '«How are you?» pregunta cómo estás.', 'Te preguntan cómo estás.'),
  Q('¿Qué significa «My favourite colour is red»?', 'Mi color favorito es el rojo', ['Me gusta el rojo y el azul', 'Mi coche es rojo', 'Tengo un lápiz rojo'], 'Favourite = favorito.', 'Favourite = favorito.')
], 'Conversación');
A('ing', 1, [
  Q('Alguien te dice «Thank you». ¿Qué respondes?', 'You’re welcome.', ['Good night.', 'I’m nine.', 'It’s blue.'], '«You’re welcome» significa «de nada».', 'Respuesta a «gracias».'),
  Q('¿Qué respuesta va con «Do you play tennis?»', 'Yes, I do.', ['Yes, I am.', 'Yes, I can.', 'Yes, it is.'], 'Do you…? → Yes, I do / No, I don’t.', 'Do → do.'),
  Q('¿Qué respuesta va con «Where are you from?»', 'I’m from Spain.', ['I’m nine.', 'I’m fine.', 'It’s Monday.'], '«Where are you from?» pregunta de dónde eres.', 'Es de dónde eres.')
], 'Conversación');

/* ============== MÚSICA, PLÁSTICA Y EF (5 %, genéricas: que el profe las revise) ============== */
CONTENT.repasoAdd('arte', 1, [
  Q('Música: ¿cuántas líneas tiene un pentagrama?', '5', ['4', '6', '8'], 'Penta significa «cinco»: el pentagrama tiene cinco líneas.', 'Penta = cinco.'),
  Q('Música: el violín es un instrumento de…', 'cuerda', ['viento', 'percusión', 'teclado'], 'El violín suena al frotar sus cuerdas con un arco.', 'Tiene cuerdas.'),
  Q('Música: ¿qué instrumento usas cuando cantas?', 'la voz', ['la flauta', 'el tambor', 'el piano'], 'La voz es el instrumento que llevamos con nosotros.', 'No necesitas comprarlo.'),
  Q('Plástica: si mezclas rojo y amarillo, sale…', 'naranja', ['verde', 'morado', 'marrón'], 'Rojo + amarillo = naranja.', 'Piensa en una naranja.'),
  Q('Plástica: un autorretrato es…', 'un retrato de uno mismo', ['un paisaje', 'un dibujo de un animal', 'una fotografía de un edificio'], 'Auto significa «uno mismo».', 'Auto = uno mismo.'),
  Q('Educación Física: después de hacer ejercicio conviene…', 'estirar y beber agua', ['no moverse más', 'comer muchos dulces', 'ir corriendo a la ducha fría'], 'Estirar ayuda a los músculos y beber agua repone lo que sudamos.', 'Cuida tu cuerpo.'),
  Q('Educación Física: ¿cuántos jugadores de un equipo hay a la vez en la pista de baloncesto?', '5', ['6', '7', '11'], 'En baloncesto juegan cinco por equipo.', 'Son menos que en fútbol.')
]);
CONTENT.repasoExtra = true;
})();
