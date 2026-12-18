/* =========================================================
   REPASO DEL 1.er TRIMESTRE DE 3.º (todas las asignaturas) + lo que ya se
   da en el juego (sílabas, sumas y restas con llevadas, inglés básico).
   Se usa en la Misión 4 (La leyenda del Trol): los duelos con tema 'repaso'.

   Añade a CONTENT:
     CONTENT.challenge('repaso', nivel) → una pregunta de repaso (mezcla de asignaturas)
     CONTENT.repasoStats() → {preguntas, arte} para comprobar el límite del 5 %
   Contenidos: «Contenidos por trimestre y curso, programaciones 26-27» (3.º, 1.er trim.):
     Lengua · Matemáticas · Ciencias de la Naturaleza · Ciencias Sociales · Inglés (Units 1 y 2).
   Música, plástica y EF NO figuran en ese documento: sus preguntas son genéricas de 3.º,
   salen como máximo en el 5 % de las preguntas y el profe debe revisarlas.
   ========================================================= */
(() => {
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.random() * a.length | 0];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickN = (a, n) => shuf(a).slice(0, n);

/* una pregunta: ok y wrong son textos o números; opts sale mezclado */
const Q = (q, ok, wrong, exp, hint) => {
  const w = [...new Set(wrong.map(String))].filter(x => x != String(ok));
  return { q, ok: String(ok), opts: shuf([String(ok), ...w.slice(0, 3)]), exp, hint: hint || '' };
};
/* numéricas: rellena con ok±k si faltan respuestas falsas */
const N = (q, ok, wrong, exp, hint) => {
  const w = [...new Set(wrong.filter(x => x > 0 && x != ok))];
  for (let d = 1; w.length < 3; d++) { if (!w.includes(ok + d)) w.push(ok + d); }
  return Q(q, ok, w, exp, hint);
};
const ord = (a, b) => a.localeCompare(b, 'es');
/* errores típicos: no llevarse / restar «el pequeño del grande» en cada cifra */
const digs = n => String(n).split('').map(Number);
const noCarry = (a, b) => { const x = digs(a).reverse(), y = digs(b).reverse(); return +x.map((d, i) => (d + (y[i] || 0)) % 10).reverse().join(''); };
const noBorrow = (a, b) => { const x = digs(a).reverse(), y = digs(b).reverse(); return +x.map((d, i) => Math.abs(d - (y[i] || 0))).reverse().join(''); };
const carries = (a, b) => { const x = digs(a).reverse(), y = digs(b).reverse(); let c = 0; for (let i = 0; i < x.length; i++) { if (x[i] + (y[i] || 0) + c >= 10) return true; } return false; };
const borrows = (a, b) => { const x = digs(a).reverse(), y = digs(b).reverse(); return y.some((d, i) => d > x[i]); };

/* ---------- LENGUA (1.er trimestre) ---------- */
const PALD = ['abeja', 'barco', 'casa', 'dedo', 'espejo', 'flor', 'gato', 'hoja', 'isla', 'jirafa', 'lápiz', 'mesa', 'nube', 'oso', 'pelota', 'queso', 'rana', 'sol', 'tren', 'uva', 'zapato'];
const ALF = 'abcdefghijklmnñopqrstuvwxyz'.split('');
/* sílaba tónica en MAYÚSCULAS: su posición dice si es aguda, llana o esdrújula */
const ACENTO = ['ca-FÉ', 'can-CIÓN', 'pa-PEL', 'so-FÁ', 'ra-TÓN', 're-LOJ', 'a-DIÓS', 'ME-sa', 'ÁR-bol', 'LÁ-piz', 'a-ZÚ-car', 'LI-bro', 'CA-sa', 'GA-to', 'PÁ-ja-ro', 'te-LÉ-fo-no', 'MÚ-si-ca', 'PLÁ-ta-no', 'mur-CIÉ-la-go', 'ÁN-ge-les'];
const clase = w => { const s = w.split('-'), i = s.findIndex(x => x == x.toUpperCase() && /[A-ZÁÉÍÓÚ]/.test(x)); const k = s.length - 1 - i; return ['aguda', 'llana', 'esdrújula'][k]; };
const SIN = [['contento', 'alegre', ['triste', 'enfadado', 'cansado']], ['grande', 'enorme', ['pequeño', 'estrecho', 'lento']], ['bonito', 'hermoso', ['feo', 'raro', 'sucio']], ['rápido', 'veloz', ['lento', 'fuerte', 'ruidoso']], ['casa', 'hogar', ['calle', 'árbol', 'jardín']], ['hablar', 'conversar', ['callar', 'correr', 'dormir']]];
const DIM = [['casa', 'casita', 'casona'], ['perro', 'perrito', 'perrazo'], ['libro', 'librito', 'librote'], ['pan', 'panecillo', 'panazo'], ['mesa', 'mesita', 'mesona'], ['gato', 'gatito', 'gatazo']];
const DER = [['pan', 'panadero', ['pantalla', 'pato', 'pantera']], ['zapato', 'zapatería', ['zarpazo', 'zarza', 'zafiro']], ['flor', 'florero', ['flotador', 'flecha', 'flaco']], ['leche', 'lechero', ['lechuga', 'lecho', 'lengua']], ['libro', 'librería', ['librar', 'libélula', 'limpio']]];
const COMP = [['paraguas', 'para + aguas'], ['sacapuntas', 'saca + puntas'], ['abrelatas', 'abre + latas'], ['lavaplatos', 'lava + platos'], ['rascacielos', 'rasca + cielos'], ['girasol', 'gira + sol']];
const GN = [['perros', 'masculino plural'], ['flores', 'femenino plural'], ['niña', 'femenino singular'], ['lápiz', 'masculino singular'], ['casas', 'femenino plural'], ['gato', 'masculino singular']];
const LEN = [
  () => { const w = pickN(PALD, 4), s = w.slice().sort(ord), first = Math.random() < .6; return Q(`¿Qué palabra aparece ${first ? 'primero' : 'la última'} en el diccionario?`, first ? s[0] : s[3], w, `En el diccionario las palabras van por orden alfabético: ${s.join(', ')}.`, 'Mira la primera letra de cada una; si coinciden, la segunda.'); },
  () => { const i = R(1, ALF.length - 2), a = ALF[i - 1], b = ALF[i + 1]; return Q(`¿Qué letra va entre la «${a}» y la «${b}» en el abecedario?`, ALF[i], [ALF[i - 2] || ALF[i + 2], ALF[i + 2] || ALF[i - 2], ALF[i + 3] || ALF[i - 3]], `El abecedario sigue así: …${a}, ${ALF[i]}, ${b}…`, 'Recita el abecedario despacio.'); },
  Q('¿Cuántas letras tiene el abecedario español?', '27', ['26', '25', '28'], 'El abecedario español tiene 27 letras, con la ñ.', 'Recuerda la ñ.'),
  () => { const w = pick(ACENTO), c = clase(w), plano = w.toLowerCase(); return Q(`«${plano.replace(/-/g, '')}» es una palabra…`, c, ['aguda', 'llana', 'esdrújula'], `${w}: la sílaba que suena más fuerte es la ${c == 'aguda' ? 'última' : c == 'llana' ? 'penúltima' : 'antepenúltima'}, así que es ${c}.`, 'Busca la sílaba que suena más fuerte y cuenta desde el final.'); },
  Q('Las palabras agudas llevan tilde cuando terminan en…', 'n, s o vocal', ['z', 'l', 'r'], 'Canción, café y compás llevan tilde. Papel y reloj, no.', 'Piensa en: canción, café, compás.'),
  Q('Las palabras esdrújulas llevan tilde…', 'siempre', ['nunca', 'solo si acaban en vocal', 'solo si acaban en n'], 'Teléfono, música y pájaro: las esdrújulas siempre llevan tilde.', 'Todas las esdrújulas la llevan.'),
  Q('Adivina, adivinanza: «Oro parece, plata no es». ¿Qué es?', 'el plátano', ['la pera', 'la luna', 'el limón'], 'La adivinanza «Oro parece, plata no es, abre la cortina y verás qué es» habla del plátano.', 'Piensa en la fruta amarilla.'),
  Q('Un texto expositivo sirve para…', 'explicar un tema con datos', ['contar un chiste', 'hacer rimar palabras', 'representar una obra'], 'Los textos expositivos explican información de forma ordenada.', 'Exponer = explicar.'),
  Q('¿Qué es una sigla?', 'una palabra formada con las iniciales de varias palabras', ['una palabra que rima', 'una frase muy larga', 'una palabra con tilde'], 'Por ejemplo, ONU es la sigla de Organización de las Naciones Unidas.', 'ONU, DNI, UE…'),
  Q('¿Cómo se llaman las tres partes de un cuento?', 'inicio, nudo y desenlace', ['título, dibujo y final', 'principio, rima y verso', 'saludo, acto y despedida'], 'Un cuento empieza (inicio), se complica (nudo) y se resuelve (desenlace).', 'Primero, el problema y la solución.'),
  Q('En el nudo de un cuento…', 'aparece el problema', ['se presentan los personajes', 'termina la historia', 'se pone el título'], 'En el nudo ocurre lo que complica la historia.', 'Es la parte del medio.'),
  () => { const [w, d, bad] = pick(DER); return Q(`¿Qué palabra es derivada de «${w}»?`, d, bad, `«${d}» viene de «${w}»: comparten la raíz y el significado.`, 'No basta con que empiece igual: tiene que tener relación.'); },
  Q('La polisemia es cuando una palabra…', 'tiene varios significados', ['rima con otra', 'se escribe igual que otra', 'tiene muchas sílabas'], 'Por ejemplo, «banco» es para sentarse y también donde se guarda el dinero.', 'Poli = muchos.'),
  Q('«Banco» puede ser un asiento del parque o un edificio donde se guarda el dinero. Eso es…', 'polisemia', ['sinonimia', 'derivación', 'composición'], 'Una palabra con varios significados es polisémica.', 'Poli = muchos, semia = significado.'),
  Q('Una fábula es un relato corto, con animales que hablan, que termina con…', 'una moraleja', ['un dibujo', 'una adivinanza', 'una canción'], 'La enseñanza final de una fábula se llama moraleja.', 'Es la lección.'),
  () => { const i = R(0, DIM.length - 1), [b, d, a] = DIM[i], dim = Math.random() < .5, o = DIM.filter((_, k) => k != i); return Q(`${dim ? 'El diminutivo' : 'El aumentativo'} de «${b}» es…`, dim ? d : a, [dim ? a : d, ...pickN(o, 2).map(x => dim ? x[1] : x[2])], `${b} → ${dim ? d : a}.`, dim ? 'Los diminutivos hacen pequeño: -ito, -illo.' : 'Los aumentativos hacen grande: -ón, -azo.'); },
  () => { const [w, f] = pick(COMP); return Q(`¿Qué dos palabras forman «${w}»?`, f, COMP.filter(x => x[0] != w).map(x => x[1]), `${w} = ${f}: es una palabra compuesta.`, 'Una palabra compuesta junta dos palabras en una.'); },
  Q('¿Cuál de estas es una palabra compuesta?', 'sacapuntas', ['zapato', 'mesa', 'cuchara'], 'Sacapuntas junta «saca» y «puntas».', 'Busca la que se pueda partir en dos palabras.'),
  Q('«Manzanas, peras y uvas». ¿Qué signo usamos para separar los elementos de esta lista?', 'la coma', ['los dos puntos', 'el punto', 'la exclamación'], 'La coma separa los elementos de una lista.', 'Es el signo que hace una pausa corta.'),
  Q('Los dos puntos (:) se escriben…', 'antes de una lista y después del saludo de una carta', ['al final de una pregunta', 'antes de una exclamación', 'en medio de una palabra'], 'Ejemplo: «Querida abuela:» y «Compra: pan, leche y huevos».', 'Anuncian algo que viene a continuación.'),
  () => { const [a, b, bad] = pick(SIN); return Q(`Un sinónimo de «${a}» es…`, b, bad, `«${a}» y «${b}» significan casi lo mismo.`, 'Sinónimo = significa lo mismo.'); },
  () => { const [w, gn] = pick(GN); return Q(`«${w}»: ¿qué género y número tiene?`, gn, ['masculino singular', 'masculino plural', 'femenino singular', 'femenino plural'], `«${w}» es ${gn}.`, 'Fíjate en la terminación: -s = plural.'); },
  Q('«Madrid» y «Lucía» son nombres…', 'propios', ['comunes', 'compuestos', 'derivados'], 'Los nombres propios se escriben con mayúscula.', 'Nombran a un lugar o persona concretos.'),
  Q('«Perro», «mesa» y «ciudad» son nombres…', 'comunes', ['propios', 'compuestos', 'derivados'], 'Los nombres comunes nombran cosas, animales o personas en general.', 'Se escriben con minúscula.'),
  Q('¿Cuál está bien escrita?', '¿Cómo te llamas?', ['¿Cómo te llamas', 'Cómo te llamas?', '¡Cómo te llamas?'], 'Las preguntas se abren con ¿ y se cierran con ?', 'Hay que abrir y cerrar.'),
  Q('¿Cuál está bien escrita?', '¡Qué alegría!', ['¡Qué alegría?', 'Qué alegría!', '¿Qué alegría!'], 'Las exclamaciones se abren con ¡ y se cierran con !', 'Hay que abrir y cerrar.'),
  Q('Después de un punto, la siguiente palabra se escribe con…', 'mayúscula', ['minúscula', 'tilde', 'coma'], 'Después de punto empieza una oración nueva: mayúscula inicial.', 'Es el principio de una oración.'),
  Q('¿Cuál está bien escrita?', 'Hoy voy con Lucía al parque.', ['hoy voy con lucía al parque.', 'Hoy voy con lucía al parque.', 'hoy voy con Lucía al parque'], 'Mayúscula al empezar y en los nombres propios, y punto al final.', 'Mayúscula al inicio y en los nombres propios.')
];

/* ---------- MATEMÁTICAS (1.er trimestre) ---------- */
const ORDI = ['primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno', 'décimo'];
const POS = ['unidades', 'decenas', 'centenas', 'unidades de millar'];
const NUMB = () => { const d = shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4); return +d.join(''); };
const mil = n => n; // los números de 4 cifras se escriben juntos
const MAT = [
  () => { const n = NUMB(), k = R(0, 3), d = digs(n)[3 - k], v = d * 10 ** k; return N(`En el número ${mil(n)}, ¿qué valor tiene la cifra ${d}?`, v, [d, d * 10, d * 100, d * 1000], `La cifra ${d} está en las ${POS[k]}: vale ${v}.`, 'Unidades, decenas, centenas y unidades de millar, de derecha a izquierda.'); },
  () => { const n = NUMB(), x = digs(n); return Q(`¿Qué número es ${x[0] * 1000} + ${x[1] * 100} + ${x[2] * 10} + ${x[3]}?`, n, [+[x[1], x[0], x[2], x[3]].join(''), +[x[0], x[2], x[1], x[3]].join(''), +[x[0], x[1], x[3], x[2]].join('')], `${x[0] * 1000} + ${x[1] * 100} + ${x[2] * 10} + ${x[3]} = ${n}.`, 'Cada sumando es una cifra con su valor.'); },
  () => { const a = NUMB(); let b; do b = Math.random() < .5 ? a + R(1, 90) : a - R(1, 90); while (b < 1000 || b > 9999 || b == a); const s = a < b ? '<' : '>'; return Q(`¿Qué signo va en ${a} ◻ ${b}?`, s, ['<', '>', '='], `${a} ${s} ${b}.`, 'El signo abre la boca hacia el número mayor.'); },
  () => { const i = R(0, 9); return Q(`¿Qué número ordinal es «${ORDI[i]}»?`, `${i + 1}.º`, pickN([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(x => x != i + 1), 3).map(x => `${x}.º`), `«${ORDI[i]}» es el ${i + 1}.º.`, 'Cuenta: primero, segundo, tercero…'); },
  () => { const n = NUMB(), c = Math.random() < .5, r = c ? Math.round(n / 100) * 100 : Math.round(n / 10) * 10; return N(`Redondea ${n} a las ${c ? 'centenas' : 'decenas'}.`, r, c ? [Math.floor(n / 100) * 100, Math.ceil(n / 100) * 100 + 100, Math.floor(n / 10) * 10] : [Math.floor(n / 10) * 10, Math.floor(n / 10) * 10 + 20, Math.round(n / 100) * 100], `Miramos la cifra de la derecha: si es 5 o más, la anterior sube una. Queda ${r}.`, 'Si la cifra de la derecha es 5 o más, la anterior sube una.'); },
  () => { let a, b; do { a = R(1200, 4800); b = R(1100, 4400); } while (!carries(a, b) || a + b > 9999); return N(`${a} + ${b} = ?`, a + b, [noCarry(a, b), a + b + 10, a + b - 10, a + b + 100], `${a} + ${b} = ${a + b}.`, 'Si las unidades suman 10 o más, te llevas una a las decenas (y así con las demás).'); },
  () => { let a, b; do { a = R(2200, 8800); b = R(1100, 4400); } while (!borrows(a, b) || a <= b); return N(`${a} − ${b} = ?`, a - b, [noBorrow(a, b), a - b + 10, a - b - 10, a - b + 100], `${a} − ${b} = ${a - b}. Comprueba: ${a - b} + ${b} = ${a}.`, 'Si arriba hay menos que abajo, pide prestada una decena (o centena).'); },
  Q('3 + 5 = 5 + 3. Esto es la propiedad…', 'conmutativa', ['asociativa', 'distributiva', 'resta'], 'Al cambiar el orden de los sumandos, la suma no cambia.', 'Conmutar = cambiar de sitio.'),
  Q('(2 + 3) + 4 = 2 + (3 + 4). Esto es la propiedad…', 'asociativa', ['conmutativa', 'distributiva', 'resta'], 'Al agrupar los sumandos de otra forma, la suma no cambia.', 'Asociar = agrupar.'),
  () => { const bill = pick([10, 20, 50]), c = R(3, bill - 2); return N(`Pagas con un billete de ${bill} € una compra de ${c} €. ¿Cuánto te devuelven?`, bill - c, [c, bill + c, bill - c + 1, bill - c - 1], `${bill} − ${c} = ${bill - c} €.`, 'Resta lo que pagas menos lo que cuesta.'); },
  Q('Antes de resolver un problema, lo primero es…', 'leer y entender qué pregunta', ['hacer la cuenta enseguida', 'dibujar un monstruo', 'copiar los números'], 'Primero se lee y se entiende; después se piensa la operación y se comprueba.', 'Leer despacio.'),
  () => { const a = R(2, 9), n = R(3, 6); return Q(`${Array(n).fill(a).join(' + ')} se escribe como…`, `${n} × ${a}`, [`${a} × ${a}`, `${a} × ${a + n}`, `${a} + ${n}`], `${n} veces ${a}: ${n} × ${a} = ${n * a}.`, 'La multiplicación es una suma que repite el mismo número.'); },
  () => { const a = R(2, 10), b = R(2, 10); return N(`${a} × ${b} = ?`, a * b, [a * b + a, a * b - a, a * b + b, a * b - b], `${a} × ${b} = ${a * b}.`, `Piensa en la tabla del ${a}.`); },
  () => { const a = R(11, 99), p = pick([10, 100, 1000]); return N(`${a} × ${p} = ?`, a * p, [a * p / 10, a * p * 10, a + p], `Al multiplicar por ${p}, añadimos ${String(p).length - 1} ${p == 10 ? 'cero' : 'ceros'}: ${a * p}.`, 'Por 10, 100 o 1000: añade ceros.'); },
  () => { let a, b; do { a = R(12, 79); b = R(3, 9); } while (units10(a) * b < 10); return N(`${a} × ${b} = ?`, a * b, [a * b + 10, a * b - 10, a * b + b, (a - 1) * b], `${a} × ${b} = ${a * b}. Multiplica cada cifra y suma las llevadas.`, 'Empieza por las unidades y suma lo que te llevas.'); },
  () => { const d = R(2, 9), c = R(2, 10), n = d * c; return N(`${n} ÷ ${d} = ?`, c, [c + 1, c - 1, c + 2, d], `${n} ÷ ${d} = ${c}, porque ${d} × ${c} = ${n}.`, 'Piensa: ¿qué número por ' + d + ' da ' + n + '?'); },
  Q('En 20 ÷ 4 = 5, el número 20 es el…', 'dividendo', ['divisor', 'cociente', 'resto'], 'Dividendo ÷ divisor = cociente.', 'Es el número que se reparte.'),
  Q('En 20 ÷ 4 = 5, el número 4 es el…', 'divisor', ['dividendo', 'cociente', 'resto'], 'Dividendo ÷ divisor = cociente.', 'Es entre cuántos se reparte.'),
  () => { const d = R(3, 9), c = R(2, 9), r = R(1, d - 1), n = d * c + r; return N(`${n} ÷ ${d}: ¿cuál es el resto?`, r, [c, d, d - r], `${n} = ${d} × ${c} + ${r}: el cociente es ${c} y el resto, ${r}.`, 'El resto es lo que sobra y siempre es menor que el divisor.'); },
  Q('En una división, el resto siempre es…', 'menor que el divisor', ['mayor que el divisor', 'igual al cociente', 'cero'], 'Si el resto fuera igual o mayor que el divisor, aún se podría repartir más.', 'No se puede repartir lo que sobra.'),
  () => { const f = pick([['la mitad', 2], ['un tercio', 3], ['un cuarto', 4]]), n = f[1] * R(2, 9); return N(`¿Cuál es ${f[0]} de ${n}?`, n / f[1], [n - n / f[1], n / f[1] + 1, n / f[1] - 1, n * f[1]], `${n} ÷ ${f[1]} = ${n / f[1]}.`, `${f[0]} es repartir en ${f[1]} partes iguales.`); }
];
function units10(n) { return n % 10; }

/* ---------- CIENCIAS DE LA NATURALEZA (1.er trimestre) ---------- */
const NAT = [
  Q('¿Cuál es el primer paso del método científico?', 'observar y hacerse una pregunta', ['sacar las conclusiones', 'contar los resultados a otros', 'comprar el material'], 'Todo empieza observando y preguntando: ¿por qué pasa esto?', 'Los científicos primero miran con atención.'),
  Q('Una hipótesis es…', 'una posible respuesta que hay que comprobar', ['un resultado seguro', 'una pregunta sin respuesta', 'un dibujo del experimento'], 'La hipótesis se comprueba con un experimento.', 'Es una idea que todavía no está probada.'),
  Q('¿Para qué sirve un experimento?', 'para comprobar una hipótesis', ['para jugar', 'para copiar un libro', 'para no tener que pensar'], 'Con el experimento vemos si la hipótesis es cierta.', 'Se hace para probar una idea.'),
  Q('Después de analizar los datos de un experimento, se sacan…', 'conclusiones', ['hipótesis nuevas sin comprobar', 'preguntas nuevas solamente', 'deberes'], 'Las conclusiones dicen qué hemos descubierto.', 'Es lo que hemos aprendido.'),
  Q('Un algoritmo es…', 'una lista de pasos ordenados para resolver algo', ['un tipo de robot', 'un juego', 'un número muy grande'], 'En el pensamiento computacional, un algoritmo son las instrucciones paso a paso.', 'Piensa en una receta de cocina.'),
  Q('Un robot sigue estas órdenes: «avanza, gira a la derecha, avanza». Si falla, hay que…', 'revisar los pasos y corregir el error', ['tirar el robot', 'cambiar de robot', 'no hacer nada'], 'Buscar y corregir errores en los pasos se llama depurar.', 'Se revisa paso a paso.'),
  Q('¿Cuál de estos es un ser inerte?', 'una piedra', ['un gato', 'un árbol', 'una abeja'], 'Una piedra no nace, no se alimenta ni se reproduce: es inerte.', 'No nace ni crece.'),
  Q('¿Cuáles son las tres funciones vitales de los seres vivos?', 'nutrición, relación y reproducción', ['correr, saltar y dormir', 'nacer, crecer y morir', 'ver, oír y oler'], 'Los seres vivos se nutren, se relacionan con el entorno y se reproducen.', 'Son tres: comer, reaccionar y tener descendencia.'),
  Q('Una planta gira sus hojas hacia la luz. ¿Qué función vital es?', 'relación', ['nutrición', 'reproducción', 'ninguna'], 'Responder a lo que pasa en el entorno es la función de relación.', 'La planta responde a la luz.'),
  Q('¿Qué parte de la planta absorbe el agua del suelo?', 'la raíz', ['la flor', 'la hoja', 'el fruto'], 'La raíz sujeta la planta y absorbe agua y sales.', 'Está bajo tierra.'),
  Q('¿Qué parte de la planta sostiene las hojas y las flores?', 'el tallo', ['la raíz', 'el fruto', 'la semilla'], 'El tallo sostiene y lleva el agua a las demás partes.', 'Es como el «cuerpo» de la planta.'),
  Q('Las hojas de una planta fabrican su alimento con luz, agua y aire. Este proceso se llama…', 'fotosíntesis', ['respiración', 'germinación', 'polinización'], 'En la fotosíntesis la planta fabrica su propio alimento usando la luz del sol.', 'Foto = luz.'),
  Q('¿Qué necesita una planta para hacer la fotosíntesis?', 'luz del sol, agua y aire', ['solo tierra', 'oscuridad y calor', 'azúcar y sal'], 'Con luz, agua y aire fabrica su alimento.', 'Foto = luz.'),
  Q('¿Para qué sirve la flor de una planta?', 'para la reproducción', ['para absorber agua', 'para sujetar la planta', 'para fabricar el alimento'], 'De la flor salen los frutos, que guardan las semillas.', 'De la flor nace el fruto.'),
  Q('¿Dónde están las semillas de una planta?', 'dentro del fruto', ['dentro del tallo', 'en la raíz', 'en las hojas'], 'El fruto protege las semillas, y de las semillas nacen nuevas plantas.', 'Piensa en una manzana o un melocotón.'),
  Q('Un rosal, con ramas que salen casi desde el suelo, es un…', 'arbusto', ['árbol', 'hierba', 'musgo'], 'Los arbustos tienen varias ramas desde la base; los árboles, un tronco grueso.', 'No tiene un tronco único.'),
  Q('Un pino, con un tronco grueso y muchas ramas arriba, es un…', 'árbol', ['arbusto', 'hierba', 'alga'], 'Los árboles tienen un tronco alto y grueso.', 'Tiene un solo tronco.'),
  Q('Las plantas fabrican su propio alimento, pero los animales…', 'tienen que comer otros seres vivos', ['no necesitan alimento', 'se alimentan de luz', 'beben solo agua'], 'Los animales se alimentan de plantas o de otros animales.', 'Los animales no hacen fotosíntesis.')
];

/* ---------- CIENCIAS SOCIALES (1.er trimestre) ---------- */
const SOC = [
  Q('La Tierra gira sobre sí misma. Este movimiento se llama…', 'rotación', ['traslación', 'órbita', 'inclinación'], 'La rotación dura 24 horas y por eso hay día y noche.', 'Rotar = girar sobre uno mismo.'),
  Q('La Tierra gira alrededor del Sol. Este movimiento se llama…', 'traslación', ['rotación', 'eclipse', 'marea'], 'La traslación dura un año.', 'Trasladarse = ir de un sitio a otro alrededor del Sol.'),
  Q('¿Cuánto tarda la Tierra en dar una vuelta completa alrededor del Sol?', 'un año', ['un día', 'un mes', 'una semana'], 'La traslación dura 365 días, un año.', 'Es lo que dura un año.'),
  Q('¿Qué movimiento de la Tierra produce el día y la noche?', 'la rotación', ['la traslación', 'las mareas', 'las estaciones'], 'Al girar sobre sí misma, una parte mira al Sol (día) y otra no (noche).', 'La Tierra gira cada 24 horas.'),
  Q('Las estaciones del año son…', 'primavera, verano, otoño e invierno', ['sol, lluvia, viento y nieve', 'mañana, tarde, noche y madrugada', 'enero, abril, julio y octubre'], 'Hay cuatro estaciones, que se repiten cada año.', 'Son cuatro.'),
  Q('¿Qué estación va después del verano?', 'otoño', ['primavera', 'invierno', 'verano'], 'El orden es: primavera, verano, otoño e invierno.', 'Cuando se caen las hojas.'),
  Q('¿Por qué hay estaciones?', 'porque la Tierra se traslada alrededor del Sol y está inclinada', ['porque el Sol se acerca y se aleja', 'porque la Luna gira', 'porque cambia el viento'], 'Por la traslación y la inclinación de la Tierra, la luz solar llega con distinta fuerza a lo largo del año.', 'Piensa en el movimiento de traslación.'),
  Q('El globo terráqueo es…', 'una representación de la Tierra en forma de esfera', ['un mapa de una ciudad', 'un plano de un colegio', 'una foto del Sol'], 'La Tierra es casi una esfera; el globo la representa tal cual es.', 'Tiene forma de bola.'),
  Q('La línea imaginaria que divide la Tierra en hemisferio norte y hemisferio sur es…', 'el ecuador', ['el meridiano', 'el trópico', 'el polo'], 'El ecuador pasa por el centro del globo.', 'Está a mitad de camino entre los polos.'),
  Q('Un mapa físico muestra…', 'montañas, ríos y mares', ['países y ciudades', 'las calles de un barrio', 'el tiempo que hace'], 'El mapa físico dibuja el relieve y las aguas.', 'Físico = naturaleza.'),
  Q('Un mapa político muestra…', 'países, comunidades y ciudades', ['montañas y ríos', 'el clima', 'las estrellas'], 'El mapa político marca las fronteras y las divisiones.', 'Político = divisiones.'),
  Q('Un plano muestra…', 'las calles y edificios de un lugar pequeño', ['todo el planeta', 'las montañas de España', 'las estaciones'], 'Un plano representa con detalle una ciudad, un barrio o un edificio.', 'Sirve para moverse por una ciudad.'),
  Q('El Sol sale por el…', 'este', ['oeste', 'norte', 'sur'], 'El Sol sale por el este (por donde amanece) y se pone por el oeste.', 'Amanece por el este.'),
  Q('¿Hacia dónde señala siempre la aguja de una brújula?', 'hacia el norte', ['hacia el este', 'hacia el sur', 'hacia el Sol'], 'La brújula señala siempre el norte.', 'Se usa para orientarse.'),
  Q('Una playa y un acantilado son parte de un paisaje de…', 'costa', ['interior', 'montaña', 'desierto'], 'Los paisajes de costa están junto al mar.', 'Están junto al mar.'),
  Q('Una montaña y una llanura lejos del mar son un paisaje de…', 'interior', ['costa', 'isla', 'puerto'], 'Los paisajes de interior no están junto al mar.', 'Están lejos del mar.'),
  Q('Un trozo de tierra rodeado de agua por todas partes es…', 'una isla', ['un cabo', 'un valle', 'una península'], 'Una isla está rodeada de agua; una península, por casi todos lados.', 'Está rodeada de mar.'),
  Q('Los archipiélagos de España son…', 'Baleares y Canarias', ['Cataluña y Aragón', 'Madrid y Navarra', 'Galicia y Asturias'], 'Baleares está en el Mediterráneo y Canarias, en el Atlántico.', 'Son islas.'),
  Q('El pico más alto de España es el Teide. ¿En qué isla está?', 'Tenerife', ['Mallorca', 'Ibiza', 'Menorca'], 'El Teide (más de 3 700 m) está en Tenerife, en las islas Canarias.', 'Es una de las Canarias.'),
  Q('La sierra de Guadarrama, con el pico Peñalara, está en…', 'la Comunidad de Madrid', ['Andalucía', 'Galicia', 'Cataluña'], 'El Peñalara es el pico más alto de la Comunidad de Madrid.', 'Está al norte de Madrid.'),
  Q('Los Pirineos son las montañas que separan España de…', 'Francia', ['Portugal', 'Italia', 'Marruecos'], 'Los Pirineos están en el norte de España, en la frontera con Francia.', 'Están al norte.'),
  Q('¿Cuál de estas acciones cuida el paisaje?', 'reciclar y no dejar basura', ['tirar basura al río', 'cortar muchos árboles', 'hacer fuego en el bosque'], 'Cuidar el paisaje es no ensuciarlo ni dañarlo.', 'Piensa en lo que ayuda a la naturaleza.')
];

/* ---------- INGLÉS (1.er trimestre: Unit 1 deportes · Unit 2 animales salvajes · y el inglés del juego) ---------- */
const DEP = [['tennis', 'tenis'], ['swimming pool', 'piscina'], ['gymnastics', 'gimnasia'], ['football', 'fútbol'], ['basketball', 'baloncesto'], ['sports centre', 'polideportivo'], ['swimming', 'natación']];
const ANI = [['lion', 'león'], ['snake', 'serpiente'], ['elephant', 'elefante'], ['monkey', 'mono'], ['giraffe', 'jirafa'], ['crocodile', 'cocodrilo'], ['parrot', 'loro'], ['zebra', 'cebra']];
const PARTS = [['feathers', 'plumas'], ['scales', 'escamas'], ['tail', 'cola'], ['wings', 'alas'], ['beak', 'pico'], ['trunk', 'trompa']];
const ING = [
  () => { const i = R(0, ANI.length - 1), [en, es] = ANI[i]; return Math.random() < .5 ? Q(`¿Cómo se dice «${es}» en inglés?`, en, pickN(ANI.filter((_, k) => k != i), 3).map(x => x[0]), `«${es}» se dice «${en}».`, 'Es un animal salvaje.') : Q(`¿Qué significa «${en}»?`, es, pickN(ANI.filter((_, k) => k != i), 3).map(x => x[1]), `«${en}» significa «${es}».`, 'Es un animal salvaje.'); },
  () => { const i = R(0, PARTS.length - 1), [en, es] = PARTS[i]; return Q(`¿Qué significa «${en}»?`, es, pickN(PARTS.filter((_, k) => k != i), 3).map(x => x[1]), `«${en}» significa «${es}».`, 'Es una parte del cuerpo de un animal.'); },
  Q('A parrot has got ___.', 'feathers', ['scales', 'a trunk', 'fur'], 'Un loro (parrot) tiene plumas: feathers.', 'Piensa en el loro.'),
  Q('A snake has got ___.', 'scales', ['feathers', 'wings', 'a trunk'], 'Una serpiente (snake) tiene escamas: scales.', 'Piensa en la serpiente.'),
  Q('An elephant has got a ___.', 'trunk', ['beak', 'wings', 'scales'], 'Un elefante tiene trompa: trunk.', 'Piensa en el elefante.'),
  Q('A fish hasn’t got ___.', 'legs', ['scales', 'a tail', 'eyes'], 'Los peces no tienen patas: «hasn’t got» = no tiene.', 'No tiene patas.'),
  Q('«It hasn’t got wings» significa…', 'no tiene alas', ['tiene alas', 'quiere alas', 'vuela'], '«Hasn’t got» quiere decir «no tiene».', 'Hasn’t = no.'),
  Q('«It’s got a long tail» significa…', 'tiene una cola larga', ['no tiene cola', 'quiere una cola', 'es una cola'], '«It’s got» quiere decir «tiene».', 'It’s got = tiene.'),
  Q('I ___ judo on Monday.', 'do', ['play', 'go', 'have'], 'Con judo, gimnasia o karate se usa «do»: I do judo.', 'Con judo se usa «do».'),
  Q('I ___ hockey on Friday.', 'play', ['do', 'go', 'make'], 'Con los deportes de pelota o juego se usa «play»: I play hockey.', 'Con hockey se usa «play».'),
  () => { const i = R(0, DEP.length - 1), [en, es] = DEP[i]; return Q(`¿Qué significa «${en}»?`, es, pickN(DEP.filter((_, k) => k != i), 3).map(x => x[1]), `«${en}» significa «${es}».`, 'Es un deporte o un lugar de deporte.'); },
  Q('«I play basketball on Tuesday» significa…', 'juego al baloncesto los martes', ['veo baloncesto el martes', 'me gusta el martes', 'juego al fútbol los lunes'], 'I play = yo juego · on Tuesday = el martes.', 'Fíjate en el día de la semana.'),
  Q('¿Cómo se pregunta «¿Cómo te llamas?» en inglés?', 'What’s your name?', ['How are you?', 'How old are you?', 'Where are you?'], '«What’s your name?» es «¿Cómo te llamas?».', 'Name = nombre.'),
  Q('¿Qué respuesta va con «How old are you?»', 'I’m nine years old.', ['I’m fine, thanks.', 'My name is Tom.', 'It’s blue.'], '«How old are you?» pregunta la edad.', 'Old = viejo, años.')
];

/* ---------- PREGUNTAS SORPRESA DE MÚSICA, PLÁSTICA Y EDUCACIÓN FÍSICA ----------
   Genéricas de 3.º (el documento de contenidos no las recoge): que el profe las revise. */
const ARTE = [
  Q('Música: ¿a qué familia de instrumentos pertenece la flauta?', 'viento', ['cuerda', 'percusión', 'voz'], 'La flauta suena al soplar: es un instrumento de viento.', 'Se toca soplando.'),
  Q('Música: ¿a qué familia pertenece el tambor?', 'percusión', ['viento', 'cuerda', 'voz'], 'El tambor suena al golpearlo: percusión.', 'Se toca golpeando.'),
  Q('Música: ¿cuántas notas musicales hay?', '7', ['5', '8', '12'], 'Do, re, mi, fa, sol, la y si.', 'Do, re, mi, fa, sol, la, si.'),
  Q('Plástica: ¿cuáles son los colores primarios?', 'rojo, azul y amarillo', ['rojo, verde y blanco', 'naranja, verde y morado', 'negro, blanco y gris'], 'Con los tres primarios se pueden mezclar muchos colores.', 'No se consiguen mezclando otros.'),
  Q('Plástica: si mezclas azul y amarillo, sale…', 'verde', ['naranja', 'morado', 'marrón'], 'Azul + amarillo = verde.', 'Piensa en la hierba.'),
  Q('Educación Física: antes de hacer ejercicio conviene hacer…', 'calentamiento', ['una siesta', 'una comida grande', 'nada'], 'El calentamiento prepara los músculos y evita lesiones.', 'Prepara el cuerpo.'),
  Q('Educación Física: si tu equipo pierde, lo más deportivo es…', 'felicitar al otro equipo', ['enfadarte', 'decir que han hecho trampas', 'irte'], 'Respetar y felicitar a los rivales es jugar limpio.', 'Se llama deportividad.')
];

/* ---------- el tema 'repaso' de los duelos ---------- */
const FUENTES = [['len', LEN, 3], ['mat', MAT, 3], ['nat', NAT, 2], ['soc', SOC, 2], ['ing', ING, 2]]; // las 5 asignaturas principales
const orig = CONTENT.challenge;
let asked = 0, arte = 0;
function repasoQ(level, solo) {
  if (solo) { const f1 = FUENTES.find(x => x[0] == solo); if (f1) { const e = pick(porNivel(f1, level)), q = typeof e == 'function' ? e() : e; return { ...q, opts: shuf(q.opts), bank: f1[0] }; } }
  asked++;
  // 5 %: solo una de cada 20 preguntas puede ser de música, plástica o EF (y no siempre)
  if (asked % 20 == 0 && (arte + 1) / asked <= .05 + 1e-9 && Math.random() < .7) {
    arte++; const e = pick(ARTE); return { ...e, opts: shuf(e.opts), arte: true };
  }
  const tot = FUENTES.reduce((s, f) => s + f[2], 0); let r = Math.random() * tot, f = FUENTES[0];
  for (const x of FUENTES) { if ((r -= x[2]) < 0) { f = x; break; } }
  const e = pick(porNivel(f, level)), q = typeof e == 'function' ? e() : e;
  return { ...q, opts: shuf(q.opts), bank: f[0] };
}
/* dificultad por nivel del rival: nivel 1 (tutorial, Leo) casi todo fácil · 2 (Clara, Bruno) fácil y medio ·
   3 (Elvira, Abuelo) medio y difícil · 4 o más sobre todo difíciles. Los índices son los de cada banco. */
/* preguntas añadidas después (js/repaso-3b.js): cada una lleva su nivel de dificultad (0 fácil · 1 media · 2 difícil) */
const TIER = new Map();
const SUBJ = { len: 'Lengua', mat: 'Matemáticas', nat: 'Naturales', soc: 'Sociales', ing: 'Inglés' };
function add(key, tier, items, topic) {
  const bank = { len: LEN, mat: MAT, nat: NAT, soc: SOC, ing: ING, arte: ARTE }[key];
  for (const it of items) {
    let e = it;
    if (topic && SUBJ[key]) e = typeof it == 'function' ? () => ({ ...it(), subj: SUBJ[key], topic }) : { ...it, subj: SUBJ[key], topic };
    bank.push(e); TIER.set(e, tier);
  }
}
const FACIL = { len: [0, 1, 2, 6, 9, 14, 17, 22, 23, 24, 25, 26, 27], mat: [3, 9, 10, 11, 12, 15, 16, 17], nat: [2, 6, 7, 8, 9, 10, 14, 15, 16, 17], soc: [0, 1, 2, 3, 5, 9, 10, 11, 12, 13, 14, 15, 16, 20, 21], ing: [0, 1, 2, 3, 4, 10, 12, 13] };
const DIFIC = { len: [3, 4, 5, 11, 12, 13, 19, 21], mat: [0, 5, 6, 14, 18], nat: [1, 3, 5, 11], soc: [6, 8, 17, 18, 19], ing: [5, 6] };
const PESOS = [[.75, .25, 0], [.35, .5, .15], [.15, .5, .35], [.05, .4, .55]];
function porNivel(f, level) {
  const key = f[0], bank = f[1], w = PESOS[Math.min(Math.max((level | 0) || 1, 1), 4) - 1];
  const tier = (e, i) => TIER.has(e) ? TIER.get(e) : FACIL[key].includes(i) ? 0 : DIFIC[key].includes(i) ? 2 : 1;
  let t = Math.random() < w[0] ? 0 : Math.random() < w[1] / (1 - w[0] || 1) ? 1 : 2;
  for (const k of [t, 1, 0, 2]) { const c = bank.filter((e, i) => tier(e, i) == k); if (c.length) return c; }
  return bank;
}
CONTENT.challenge = (topic, level) => topic == 'repaso' ? repasoQ(level) : /^repaso:/.test(topic) ? repasoQ(level, topic.slice(7)) : orig(topic, level); // «repaso:len» = solo Lengua, etc. (sala El Reto)
CONTENT.repasoStats = () => ({ preguntas: asked, arte });
CONTENT.repasoReset = () => { asked = 0; arte = 0; };
CONTENT.repasoAdd = add; // para js/repaso-3b.js
CONTENT.repasoH = { R, pick, shuf, pickN, Q, N, ord, digs, noCarry, noBorrow, carries, borrows };
CONTENT.repasoBanks = { len: LEN, mat: MAT, nat: NAT, soc: SOC, ing: ING, arte: ARTE }; // para comprobar el banco
CONTENT.repasoInfo = (key, e, i) => ({ tier: TIER.has(e) ? TIER.get(e) : (FACIL[key] || []).includes(i) ? 0 : (DIFIC[key] || []).includes(i) ? 2 : 1, nueva: TIER.has(e) }); // para la hoja de revisión (tools/hoja-revision)
})();
