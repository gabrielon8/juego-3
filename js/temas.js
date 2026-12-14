/* =========================================================
   TEMAS Y ESTADÍSTICAS PARA EL INFORME DE CADA ALUMNO
   - TEMAS.classify(q, pista) → { subj, topic }: asigna a cada pregunta una asignatura y un tema
     (por reglas sobre el texto; si se sabe de qué banco viene, se pasa como pista).
   - TEMAS.record(S, q, ok): suma el PRIMER intento de cada pregunta a S.stats
       S.stats = { 'Lengua': { 'Gramática': [aciertos, total], … }, … }
   - Para que el informe sea fiable hacen falta TEMAS.MIN preguntas (10) por tema o asignatura.
   Para añadir temas nuevos: añadir una regla a RULES (el orden importa: gana la primera que encaja).
   ========================================================= */
const TEMAS = (() => {
const MIN = 10; // mínimo de preguntas para fiarse de un porcentaje

/* [asignatura, tema, expresión] — dentro de cada asignatura, el orden importa */
const RULES = [
  ['Lengua', 'Vocabulario', /sin[óo]nimo|ant[óo]nimo|derivad|polisemia|diminutivo|aumentativo|compuesta|forman «|sigla|diccionario|revuelt/i],
  ['Lengua', 'Gramática', /adjetivo|g[ée]nero|n[úu]mero tiene|concuerd|nombres…? ?(propios|comunes)|sustantivo|\bverbo\b|aguda|llana|esdr[úu]jula|s[íi]laba/i],
  ['Lengua', 'Ortografía y puntuación', /c[óo]mo se escribe|bien escrit|tilde|may[úu]scula|\bcoma\b|dos puntos|\bsigno\b|abecedario|letra va|letras tiene|\bh\b|falta/i],
  ['Lengua', 'Textos y lectura', /adivinanza|\btexto|cuento|f[áa]bula|moraleja|personaje|describ|nudo|eslogan|relato|cartel/i],

  ['Matemáticas', 'Numeración', /valor tiene|¿qu[ée] n[úu]mero es|signo va|ordinal|redondea|cifra|decena|centena/i],
  ['Matemáticas', 'Problemas y lógica', /billete|devuelven|cajas|me quedan|\bfila\b|d[íi]a ser[áa]|pesa m[áa]s|\bkilo\b|serie |patr[óo]n|problema/i],
  ['Matemáticas', 'Dividir y fracciones', /÷|\d\s:\s\d|cociente|divisor|dividendo|\bresto\b|reparte|reparto|repartid|entre \d|mitad|cuarto|tercio|divisi[óo]n|sobran|hacen falta para tener mayor|urnas se llenan|montones|sobran|mantas para/i],
  ['Matemáticas', 'Multiplicar', /×|se escribe como|veces|\btabla\b/i],
  ['Matemáticas', 'Sumar y restar', /\d\s*[+−]\s*\d|propiedad|conmutativa|asociativa|suma|resta/i],

  ['Naturales', 'Método científico', /m[ée]todo cient|hip[óo]tesis|experimento|conclusion|algoritmo|robot|observar/i],
  ['Naturales', 'Animales y entorno', /ecosistema|herb[íi]voro|carn[íi]voro|om[nń][íi]voro|ov[íi]paro|viv[íi]paro/i],
  ['Naturales', 'Seres vivos', /inerte|funci[óo]n(es)? vital|ser vivo|seres vivos|nutrici[óo]n/i],
  ['Naturales', 'Plantas', /planta|ra[íi]z|tallo|\bhojas?\b|fotos[íi]ntesis|\bflor\b|fruto|semilla|[áa]rbol|arbusto|rosal|\bpino\b/i],
  ['Naturales', 'Animales y entorno', /botellas|reciclamos|naturaleza|animal|vertebrado|herb[íi]voro|carn[íi]voro|om[nń][íi]voro|ov[íi]paro|viv[íi]paro|mam[íi]fero|ecosistema|\bzoo\b|huellas|reciclar|contenedor|las tres erres|reduc/i],

  ['Sociales', 'Educación vial', /sem[áa]foro|\bSTOP\b|cebra|se[ñn]ales?\b|cruzar|peat[óo]n|prohibido/i],
  ['Sociales', 'Ayuntamiento y elecciones', /alcalde|concejal|elecciones|votar|\bvoto|\burna\b|papeleta|\bDNI\b|ayuntamiento|mayor[íi]a|campa[ñn]a|candidat|gobern|a[ñn]os\b.*concejal|concejal.*a[ñn]os/i],
  ['Sociales', 'Mapas y orientación', /\bmapa|\bplano\b|br[úu]jula|\bnorte\b|sale por|puntos cardinales/i],
  ['Sociales', 'Paisajes y relieve', /paisaje|costa|interior|\bisla|archipi[ée]lago|Teide|Guadarrama|Pirineos|monta[ñn]a|llanura|acantilado|playa|Tenerife|sierra/i],
  ['Sociales', 'La localidad y los barrios', /ciudad|barrio|localidad|farola|tuber[íi]as|calle|banco|parque|bloques/i],
  ['Sociales', 'La Tierra y el tiempo', /\bTierra\b|rotaci[óo]n|traslaci[óo]n|estaci|\ba[ñn]o\b|globo|ecuador|hemisferio|d[íi]a y la noche|verano|oto[ñn]o|primavera|invierno/i],

  ['Inglés', 'Conversación', /what[’']s your|how old|please|yes, i|respuesta va con|c[óo]mo se pregunta|c[óo]mo pides/i],
  ['Inglés', 'Gramática', /\bcan\b|can[’']t|\bgot\b|hasn[’']t|___/i],
  ['Inglés', 'Vocabulario', /significa|c[óo]mo se dice|how do you say|en ingl[ée]s/i],

  ['Música, plástica y EF', 'Música, plástica y EF', /^(M[úu]sica|Pl[áa]stica|Educaci[óo]n F[íi]sica):/]
];
/* para adivinar la asignatura cuando no se sabe de qué banco viene la pregunta */
const SUBJ_ORDER = ['Música, plástica y EF', 'Inglés', 'Matemáticas', 'Lengua', 'Naturales', 'Sociales'];
const SUBJ_HINT = {
  'Lengua': /adjetivo|sin[óo]nimo|ant[óo]nimo|c[óo]mo se escribe|concuerd|revuelt|\bsigla|diminutivo|tilde|eslogan|nombres…? ?(propios|comunes)|personajes|describir un lugar|\btexto|cuento|f[áa]bula|adivinanza|moraleja/i,
  'Inglés': /«[A-Za-z’' ]+»\s*(significa|se dice)|how do you say|en ingl[ée]s|___|\bcan\b|can[’']t|[’']s got|what[’']s|how old/i,
  'Matemáticas': /\d\s*[+−×÷:]\s*\d|÷|×|cociente|\bresto\b|caramelos|cajas|\bkilo\b|serie |patr[óo]n|d[íi]a ser[áa]|\bfila\b|papeletas (repartidas|en la bolsa)|mitad de las|cuarto de las|bolsas en|trozos|hacen falta para tener mayor|urnas se llenan|sobran|mitad de \d|mantas para|bocadillos para repartir|reparto \d|reparte \d/i
};

function classify(q, pista) {
  const text = (q.q || '') + ' ' + (q.ok || '');
  const subjs = pista ? [pista] : SUBJ_ORDER;
  for (const s of subjs) {
    if (!pista && SUBJ_HINT[s] && !SUBJ_HINT[s].test(text)) continue;
    const r = RULES.find(([a, t, re]) => a == s && re.test(text));
    if (r) return { subj: r[0], topic: r[1] };
  }
  if (!pista) { const r = RULES.find(([a, t, re]) => !SUBJ_HINT[a] && re.test(text)); if (r) return { subj: r[0], topic: r[1] }; }
  return { subj: pista || 'Otras', topic: 'Otros' };
}

/* apunta el primer intento de una pregunta (aciertos y total) */
function record(S, q, ok) {
  if (!S || !q || q._counted) return;
  q._counted = true;
  const c = q.subj ? { subj: q.subj, topic: q.topic } : classify(q);
  const st = S.stats || (S.stats = {}), sub = st[c.subj] || (st[c.subj] = {}), t = sub[c.topic] || (sub[c.topic] = [0, 0]);
  if (ok) t[0]++; t[1]++;
}
/* preguntas cuyo origen ya dice la asignatura y el tema */
const FIJO = {
  consola: { series: ['Matemáticas', 'Problemas y lógica'], anagramas: ['Lengua', 'Vocabulario'], ingles: ['Inglés', 'Vocabulario'], logica: ['Matemáticas', 'Problemas y lógica'] },
  elec: { 'gruñon': ['Sociales', 'Ayuntamiento y elecciones'] }
};
/* envuelve CONTENT.consola / CONTENT.elec para etiquetar sus preguntas */
function envolver(CONTENT) {
  for (const k of ['consola', 'elec']) {
    const f = CONTENT[k]; if (!f) continue;
    CONTENT[k] = id => { const arr = f(id), t = FIJO[k][id]; return arr.map(q => { const c = t ? { subj: t[0], topic: t[1] } : classify(q); return { ...q, subj: c.subj, topic: c.topic }; }); };
  }
}
/* CONTENT.challenge: añade asignatura y tema a cada pregunta (con pista del banco de donde sale) */
const BANCO = { len: 'Lengua', mat: 'Matemáticas', nat: 'Naturales', soc: 'Sociales', ing: 'Inglés' };
function etiquetar(CONTENT) {
  const ch = CONTENT.challenge;
  CONTENT.challenge = (topic, level) => {
    const q = ch(topic, level);
    if (q && q.q && !q.subj) {
      const pista = q.arte ? 'Música, plástica y EF' : BANCO[q.bank] || (topic == 'ciudad3' ? 'Sociales' : null);
      const c = classify(q, pista); q.subj = c.subj; q.topic = c.topic;
    }
    return q;
  };
}
if (typeof CONTENT != 'undefined' && CONTENT.challenge) { envolver(CONTENT); etiquetar(CONTENT); }
return { MIN, RULES, classify, record, envolver, etiquetar };
})();
