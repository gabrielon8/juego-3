/* Prueba rápida de TODAS las preguntas del juego (sin navegador): node tests/preguntas.js
   Genera cada pregunta fija y cada generador muchas veces y comprueba que no sale ninguna rota
   (sin texto, sin respuesta correcta entre las opciones, opciones repetidas, NaN/undefined...).
   Además comprueba que cada pregunta tiene asignatura y tema para el informe (temas.js).
   Un cambio de nombre mal hecho (p. ej. pick → pickN) que cuelga el juego se detecta aquí. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = { console, Math, window: {}, setTimeout, clearTimeout }; ctx.window = ctx; vm.createContext(ctx);
const dir = path.join(__dirname, '..', 'js');
for (const f of ['content-3', 'repaso-3', 'repaso-3b', 'ciudad-3', 'temas']) vm.runInContext(fs.readFileSync(path.join(dir, f + '.js'), 'utf8') + '\n;this.CONTENT = typeof CONTENT != "undefined" ? CONTENT : this.CONTENT; this.TEMAS = typeof TEMAS != "undefined" ? TEMAS : undefined;', ctx, { timeout: 5000, filename: f + '.js' });
const C = ctx.CONTENT, T = ctx.TEMAS;
let total = 0; const fallos = [];
function mira(donde, q, pista) {
  total++;
  const mal = m => fallos.push(donde + ': ' + m + '  → ' + JSON.stringify(q).slice(0, 160));
  if (!q || typeof q.q != 'string' || !q.q.trim()) return mal('sin texto');
  if (!Array.isArray(q.opts) || q.opts.length < 2) return mal('menos de 2 opciones');
  const ops = q.opts.map(String);
  if (!ops.includes(String(q.ok))) mal('la respuesta correcta no está en las opciones');
  if (new Set(ops).size != ops.length) mal('opciones repetidas');
  if (/NaN|undefined|\[object|Infinity/.test(q.q + ' ' + ops.join(' ') + ' ' + (q.exp || '') + ' ' + (q.hint || ''))) mal('texto con NaN/undefined');
  if (T && T.classify) { const c = q.subj ? { subj: q.subj, topic: q.topic } : T.classify(q, pista); if (!c || !c.subj || !c.topic || c.topic == 'Otros') mal('sin asignatura/tema para el informe'); }
}
const veces = f => { for (let i = 0; i < 40; i++) f(); };
const entradas = (nombre, banco, pista) => { if (Array.isArray(banco)) banco.forEach((e, i) => typeof e == 'function' ? veces(() => mira(nombre + '.' + i, e(), pista)) : mira(nombre + '.' + i, e, pista)); };
const BANCO = { len: 'Lengua', mat: 'Matemáticas', nat: 'Naturales', soc: 'Sociales', ing: 'Inglés', arte: 'Música, plástica y EF' };
for (const [k, b] of Object.entries(C.repasoBanks || {})) entradas('repaso.' + k, b, BANCO[k]);
for (const [k, b] of Object.entries(C.ciudadBanks || {})) entradas('ciudad.' + k, b, k == 'ciudad3' ? 'Sociales' : undefined);
for (const t of ['repaso', 'ciudad', 'ciudad1', 'ciudad2', 'ciudad3', 'ciudadDif'])
  for (let lv = 1; lv <= 8; lv++) veces(() => { const q = C.challenge(t, lv); if (q) mira('challenge.' + t + '.' + lv, q); });
for (const id of ['sociales', 'sanidad', 'educacion', 'movilidad', 'urbanismo', 'limpieza']) veces(() => C.conc(id).forEach((q, i) => mira('conc.' + id + '.' + i, q)));
for (const id of ['series', 'anagramas', 'ingles', 'logica']) veces(() => C.consola(id).forEach((q, i) => mira('consola.' + id + '.' + i, q)));
for (const id of ['campana', 'pista1', 'votacion', 'recuento', 'pista2', 'gobierno', 'pista3', 'gruñon']) veces(() => C.elec(id).forEach((q, i) => mira('elec.' + id + '.' + i, q)));
// recado (misión 1; la casa de Andra es la 36) y móvil (misión 2): restas generadas. Un bucle infinito con precios acabados en 0 congeló el juego, así que se prueban con límite de tiempo
for (const [nombre, js] of [['movil', 'for (let i = 0; i < 4000; i++) CONTENT.movil(i % 90 + 10)'], ['recado', 'for (const t of [27, 36, 52]) for (let i = 0; i < 1000; i++) CONTENT.recado(t)']])
  try { vm.runInContext(js, ctx, { timeout: 5000 }); } catch (e) { fallos.push(nombre + ': se cuelga o falla (' + e.message + ')'); }
if (!fallos.some(f => /se cuelga/.test(f))) for (let i = 0; i < 300; i++) { C.movil(10 + i % 90).puzzle.forEach((q, j) => mira('movil.' + j, q)); for (const t of [27, 36, 52]) C.recado(t).forEach((q, j) => mira('recado.' + t + '.' + j, q)); }
const uniq = [...new Set(fallos.map(f => f.split('  →')[0]))];
console.log(`${total} preguntas generadas · ${uniq.length} con fallos`);
if (fallos.length) { fallos.slice(0, 25).forEach(f => console.log(' ✗ ' + f)); process.exit(1); }
console.log('✓ todas bien');
