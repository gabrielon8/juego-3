/* Vuelca TODAS las preguntas del juego a preguntas.json para la hoja de revisión del profe.
   Uso: node tools/hoja-revision/volcar.js [carpeta de salida]   (por defecto, esta misma carpeta)
   Después se abre index.html con un servidor local o se publica junto a preguntas.json. */
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const ctx = { console, Math, window: {}, setTimeout, clearTimeout }; ctx.window = ctx; vm.createContext(ctx);
const dir = path.join(__dirname, '..', '..', 'js');
for (const f of ['content-3', 'repaso-3', 'repaso-3b', 'ciudad-3', 'temas'])
  vm.runInContext(fs.readFileSync(path.join(dir, f + '.js'), 'utf8') + '\n;this.CONTENT = typeof CONTENT != "undefined" ? CONTENT : this.CONTENT; this.TEMAS = typeof TEMAS != "undefined" ? TEMAS : this.TEMAS;', ctx);
const C = ctx.CONTENT, T = ctx.TEMAS;
const out = process.argv[2] || __dirname;
const recs = [];
const clean = q => ({ q: q.q, ok: String(q.ok), opts: q.opts.map(String), exp: q.exp || '', hint: q.hint || '' });
const cls = (q, pista) => q.subj ? { subj: q.subj, topic: q.topic } : T.classify(q, pista);
/* una entrada de banco: pregunta fija, o generador (se muestran hasta 3 ejemplos distintos) */
function entrada(id, sec, e, pista, tier, nueva, grupo) {
  const esGen = typeof e == 'function', ej = [], vistos = new Set();
  for (let k = 0; k < (esGen ? 14 : 1) && ej.length < (esGen ? 3 : 1); k++) {
    const q = esGen ? e() : e;
    if (vistos.has(q.q)) continue; vistos.add(q.q); ej.push(clean(q));
  }
  const q0 = esGen ? e() : e, c = cls(q0, pista);
  recs.push({ id, sec, grupo: grupo || '', subj: c.subj, topic: c.topic, tier, nueva, tipo: esGen ? 'generador' : 'fija', ej });
}
const BANCO = { len: ['LEN', 'Lengua'], mat: ['MAT', 'Matemáticas'], nat: ['NAT', 'Naturales'], soc: ['SOC', 'Sociales'], ing: ['ING', 'Inglés'], arte: ['ART', 'Música, plástica y EF'] };
for (const [k, b] of Object.entries(C.repasoBanks)) b.forEach((e, i) => {
  const info = C.repasoInfo(k, e, i);
  entrada(BANCO[k][0] + '-' + String(i + 1).padStart(3, '0'), 'repaso', e, BANCO[k][1], k == 'arte' ? null : info.tier, info.nueva);
});
const CIU = { ciudad1: ['CI1', 'Lengua y Mates'], ciudad2: ['CI2', 'Inglés y Naturales'], ciudad3: ['CI3', 'Sociales'], ciudadDif: ['DIF', 'Difíciles (testigo y Andra)'] };
for (const [k, [pre, nom]] of Object.entries(CIU)) (C.ciudadBanks[k] || []).forEach((e, i) =>
  entrada(pre + '-' + String(i + 1).padStart(3, '0'), 'ciudad', e, k == 'ciudad3' ? 'Sociales' : undefined, null, false, nom));
/* enigmas con pasos (concejalías, elecciones) y minijuegos de la consola: se muestran varias tiradas distintas */
function pasos(sec, fn, ids, nombres, pre) {
  for (const id of ids) {
    const a = fn(id), b = fn(id);
    a.forEach((q, i) => {
      const c = cls(q), gen = JSON.stringify(q) != JSON.stringify(b[i]);
      recs.push({ id: `${pre}-${id}-${i + 1}`, sec, grupo: nombres[id] || id, subj: c.subj, topic: c.topic, tier: null, nueva: false, tipo: gen ? 'generador' : 'fija', ej: gen ? [clean(q), clean(b[i])] : [clean(q)] });
    });
  }
}
pasos('enigmas', C.conc, ['sociales', 'sanidad', 'educacion', 'movilidad', 'urbanismo', 'limpieza'],
  { sociales: 'Concejalía de Servicios Sociales', sanidad: 'Concejalía de Sanidad y Consumo', educacion: 'Concejalía de Educación, Cultura y Deporte', movilidad: 'Concejalía de Movilidad, Transporte y Seguridad', urbanismo: 'Concejalía de Urbanismo', limpieza: 'Concejalía de Limpieza' }, 'CON');
pasos('enigmas', C.elec, ['campana', 'pista1', 'votacion', 'recuento', 'pista2', 'gobierno', 'pista3', 'gruñon'],
  { campana: 'Elecciones · campaña', pista1: 'Elecciones · pista 1 (cartel)', votacion: 'Elecciones · votación', recuento: 'Elecciones · recuento', pista2: 'Elecciones · pista 2 (papeletas)', gobierno: 'Elecciones · formación de gobierno', pista3: 'Elecciones · pista 3 (nota)', 'gruñon': 'Elecciones · Don Cascarrabias' }, 'ELE');
{ // consola: bancos de palabras y acertijos; se juntan varias tiradas para ver casi todo
  const nom = { series: 'Series de números', anagramas: 'Letras revueltas', ingles: 'English words', logica: 'Acertijos de lógica' };
  for (const id of ['series', 'anagramas', 'ingles', 'logica']) {
    const vistos = new Map();
    for (let k = 0; k < 60; k++) for (const q of C.consola(id)) if (!vistos.has(q.q) && vistos.size < (id == 'series' ? 6 : 24)) vistos.set(q.q, q);
    let n = 0;
    for (const q of vistos.values()) { const c = cls(q); recs.push({ id: `CNS-${id}-${String(++n).padStart(2, '0')}`, sec: 'consola', grupo: nom[id], subj: c.subj, topic: c.topic, tier: null, nueva: false, tipo: id == 'series' ? 'generador' : 'fija', ej: [clean(q)] }); }
  }
}
let commit = ''; try { commit = cp.execSync('git rev-parse --short HEAD', { cwd: path.join(__dirname, '..', '..') }).toString().trim(); } catch (e) {}
const meta = { _meta: true, fecha: new Date().toISOString().slice(0, 10), commit, total: recs.length };
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'preguntas.json'), '[\n' + [meta, ...recs].map(r => JSON.stringify(r)).join(',\n') + '\n]\n');
const por = {}; recs.forEach(r => { const k = r.sec + ' · ' + r.subj; por[k] = (por[k] || 0) + 1; });
console.log(recs.length + ' fichas →', path.join(out, 'preguntas.json')); console.log(por);
