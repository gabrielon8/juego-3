/* Prueba de la API de códigos, profes y clases (sin navegador ni Cloudflare): node tests/api.mjs
   Usa una base SQLite en memoria que imita D1 (node:sqlite, Node 22+) y llama a handle() como lo haría el Worker.
   Comprueba: los alumnos no se crean códigos, cada profe solo ve y cambia lo suyo, los interruptores son por clase
   y una base antigua (sin clases) se migra a la clase por defecto. */
import { DatabaseSync } from 'node:sqlite';

const D1 = sql => ({ prepare(q) { const st = sql.prepare(q), mk = p => ({ run: async () => { const r = st.run(...p); return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; }, first: async () => st.get(...p) || null, all: async () => ({ results: st.all(...p) }) }); return { ...mk([]), bind: (...p) => mk(p) }; } });
let fallos = 0; const ok = (c, m) => { if (!c) { fallos++; console.log('✗', m); } };
const M = 'clave-profe';
const mkCall = (env, n) => async (method, path, key, body) => { // cada prueba carga su propia copia del módulo (guarda un «ya inicializado» por base de datos)
  const { handle } = await import('../functions/api/[[route]].js?prueba=' + n);
  const r = await handle(new Request('http://x' + path, { method, headers: { 'content-type': 'application/json', ...(key ? { 'x-teacher-key': key } : {}) }, body: body ? JSON.stringify(body) : undefined }), env);
  return { s: r.status, j: await r.json().catch(() => ({})) };
};

/* ---- 1. base antigua: alumnos sin clase y la ciudad abierta con el interruptor global ---- */
{
  const sql = new DatabaseSync(':memory:'); const env = { DB: D1(sql), TEACHER_KEY: M }, call = mkCall(env, 1);
  sql.exec(`CREATE TABLE players (code TEXT PRIMARY KEY, nick TEXT NOT NULL, save TEXT NOT NULL, lvl INTEGER, tut INTEGER, mq INTEGER, pq INTEGER, xq INTEGER, defeated INTEGER, coins INTEGER, place TEXT, goal TEXT, created_at INTEGER, updated_at INTEGER);
    CREATE TABLE config (k TEXT PRIMARY KEY, v TEXT); INSERT INTO config VALUES ('ciudad','1');
    INSERT INTO players (code, nick, save, lvl, created_at, updated_at) VALUES ('LUNA-1111','Vieja','{"name":"Vieja"}',3,1,2);`);
  let r = await call('GET', '/api/teacher', M);
  ok(r.s == 200 && r.j.players.length == 1 && r.j.players[0].class_id == 1, 'migración: el alumno antiguo pasa a la clase 1');
  ok(r.j.classes.length == 1 && r.j.classes[0].ciudad === true, 'migración: la ciudad abierta se conserva en la clase 1');
  r = await call('GET', '/api/config?code=LUNA-1111'); ok(r.j.ciudad === true && r.j.cueva === false, 'migración: su alumno ve la ciudad abierta');
  r = await call('POST', '/api/save', null, { code: 'LUNA-1111', save: { name: 'Vieja' }, nick: 'Vieja', sum: {} }); ok(r.s == 200, 'migración: el código antiguo sigue guardando');
}

/* ---- 2. profes, clases y códigos ---- */
{
  const env = { DB: D1(new DatabaseSync(':memory:')), TEACHER_KEY: M }, call = mkCall(env, 2);
  let r = await call('GET', '/api/teacher', 'mala'); ok(r.s == 401, 'clave mala → 401');
  r = await call('POST', '/api/save', null, { save: { name: 'Ana' }, nick: 'Ana', sum: {} }); ok(r.s == 403, 'guardar sin código → 403 (el alumno no se crea código)');
  r = await call('POST', '/api/save', null, { code: 'ZZZ-9999', save: { name: 'X' }, nick: 'X', sum: {} }); ok(r.s == 404, 'código inventado → 404');
  r = await call('POST', '/api/teacher', M, { action: 'newCodes', class_id: 1, n: 3 }); const codes = r.j.codes || [];
  ok(codes.length == 3 && new Set(codes).size == 3, 'el principal crea 3 códigos distintos');
  r = await call('POST', '/api/teacher', M, { action: 'newCodes', class_id: 1, codes: [codes[0], 'HADA-1111', 'hada-1111'] }); ok(r.j.codes && r.j.codes.length == 2 && r.j.codes.includes('HADA-1111') && r.j.codes.includes(codes[0]), 'importa códigos propios (sin duplicar y conservando los que ya existen)');
  r = await call('POST', '/api/teacher', M, { action: 'newCodes', class_id: 1, codes: ['MAL'] }); ok(r.s == 400, 'rechaza un código con formato malo');
  r = await call('GET', '/api/load?code=' + codes[0]); ok(r.s == 200 && r.j.fresh && r.j.save === null, 'código sin estrenar → fresh');
  r = await call('POST', '/api/save', null, { code: codes[0], save: { name: 'Ana', stats: { Lengua: { Gramática: [3, 10] } } }, nick: 'Ana', sum: { lvl: 2, mq: 1 } }); ok(r.s == 200, 'guarda con su código');
  r = await call('GET', '/api/load?code=' + codes[0]); ok(r.j.save && r.j.save.name == 'Ana', 'carga la partida');
  r = await call('POST', '/api/teacher', M, { action: 'newTeacher', name: 'Compañero' }); const K = r.j.key, tid = r.j.id;
  ok(/^[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}$/.test(K || ''), 'el profe nuevo recibe una clave');
  r = await call('GET', '/api/teacher', K); ok(r.s == 200 && !r.j.me.master && r.j.classes.length == 1 && r.j.players.length == 0 && !r.j.teachers, 'el compañero solo ve su clase (vacía) y no ve la lista de profes'); const cid = r.j.classes[0].id;
  r = await call('POST', '/api/teacher', K, { action: 'newCodes', class_id: 1, n: 2 }); ok(r.s == 403, 'no crea códigos en la clase del principal');
  r = await call('POST', '/api/teacher', K, { action: 'newCodes', class_id: cid, n: 2 }); const c2 = r.j.codes || []; ok(c2.length == 2, 'crea códigos en la suya');
  await call('POST', '/api/save', null, { code: c2[0], save: { name: 'Leo', stats: { Mates: { Dividir: [1, 10] } } }, nick: 'Leo', sum: { lvl: 1 } });
  r = await call('GET', '/api/teacher', K); ok(r.j.players.length == 2, 'el compañero ve solo a sus 2');
  r = await call('GET', '/api/teacher', M); ok(r.j.players.length == 6 && r.j.classes.length == 2 && r.j.teachers.length == 1, 'el principal lo ve todo');
  r = await call('GET', '/api/teacher?code=' + codes[0], K); ok(r.s == 403, 'no ve el informe de un alumno ajeno');
  r = await call('GET', '/api/teacher?code=' + c2[0], K); ok(r.s == 200 && r.j.nick == 'Leo', 've el informe de uno suyo');
  r = await call('DELETE', '/api/teacher?code=' + codes[0], K); ok(r.s == 403, 'no borra un alumno ajeno');
  r = await call('GET', '/api/teacher?class=1&cid=' + cid, K); ok(r.j.alumnos.length == 1 && r.j.alumnos[0].Mates, 'informe de clase solo con sus alumnos');
  r = await call('GET', '/api/teacher?class=1', K); ok(r.j.alumnos.length == 1, 'su informe de clase sin cid tampoco mezcla alumnos ajenos');
  r = await call('GET', '/api/teacher?class=1', M); ok(r.j.alumnos.length == 2, 'informe global del principal');
  r = await call('POST', '/api/config', K, { class_id: 1, ciudad: true }); ok(r.s == 403, 'no abre la ciudad de otra clase');
  r = await call('POST', '/api/config', K, { class_id: cid, ciudad: true }); ok(r.s == 200, 'abre la de su clase');
  r = await call('GET', '/api/config?code=' + c2[0]); ok(r.j.ciudad === true && r.j.cueva === false, 'su alumno la ve abierta');
  r = await call('GET', '/api/config?code=' + codes[0]); ok(r.j.ciudad === false, 'el de la otra clase la ve cerrada');
  r = await call('GET', '/api/config'); ok(r.j.ciudad === false && r.j.cueva === false && r.j.libreta === false, 'sin código: todo cerrado');
  r = await call('GET', '/api/config?code=' + c2[0]); ok(r.j.libreta === false, 'el Cuaderno de repaso empieza cerrado');
  r = await call('POST', '/api/config', K, { class_id: 1, libreta: true }); ok(r.s == 403, 'no abre el cuaderno de otra clase');
  r = await call('POST', '/api/config', K, { class_id: cid, libreta: true }); ok(r.s == 200, 'abre el cuaderno de su clase');
  r = await call('GET', '/api/config?code=' + c2[0]); ok(r.j.libreta === true && r.j.ciudad === true, 'su alumno lo ve abierto y no cambia lo demás');
  r = await call('GET', '/api/config?code=' + codes[0]); ok(r.j.libreta === false, 'el de la otra clase no lo ve');
  r = await call('POST', '/api/config', K, { class_id: cid, libreta: false }); ok(r.s == 200, 'lo vuelve a cerrar');
  r = await call('POST', '/api/teacher', M, { action: 'resetKey', id: tid }); const K2 = r.j.key;
  r = await call('GET', '/api/teacher', K); ok(r.s == 401, 'la clave antigua deja de valer');
  r = await call('GET', '/api/teacher', K2); ok(r.s == 200, 'la nueva vale');
  r = await call('POST', '/api/teacher', K2, { action: 'newTeacher', name: 'x' }); ok(r.s == 403, 'un profe normal no crea profes');
  r = await call('POST', '/api/teacher', M, { action: 'delTeacher', id: tid }); ok(r.s == 409, 'no se borra a un profe con alumnos');
  r = await call('POST', '/api/teacher', K2, { action: 'delClass', id: cid }); ok(r.s == 409, 'no se borra una clase con alumnos');
  /* exportar para el Cuaderno del profesor (con su clave, solo sus alumnos, con la dirección del cuaderno) */
  r = await call('GET', '/api/teacher?export=1', K2); ok(r.s == 200 && r.j.alumnos.length == 1 && r.j.alumnos[0].code == c2[0] && r.j.alumnos[0].stats.Mates.Dividir[1] == 10, 'export: el compañero recibe solo a sus alumnos con datos');
  r = await call('GET', '/api/teacher?export=1', M); ok(r.j.alumnos.length == 2 && r.j.alumnos.every(a => !('save' in a) && !('name' in a)), 'export: el principal, todos los que han jugado, sin la partida entera');
  r = await call('GET', '/api/teacher?export=1', 'mala'); ok(r.s == 401, 'export: sin clave buena → 401');
  const { handle } = await import('../functions/api/[[route]].js?prueba=2');
  const raw = (method, origin, key) => handle(new Request('http://x/api/teacher?export=1', { method, headers: { origin, ...(key ? { 'x-teacher-key': key } : {}) } }), env);
  let x = await raw('OPTIONS', 'https://gabrielon8.github.io'); ok(x.status == 204 && x.headers.get('access-control-allow-origin') == 'https://gabrielon8.github.io', 'CORS: el cuaderno puede preguntar');
  x = await raw('GET', 'https://gabrielon8.github.io', M); ok(x.status == 200 && x.headers.get('access-control-allow-origin') == 'https://gabrielon8.github.io', 'CORS: el cuaderno recibe el export');
  x = await raw('GET', 'https://otra-web.example', M); ok(!x.headers.get('access-control-allow-origin'), 'CORS: otra web no');
  x = await raw('POST', 'https://gabrielon8.github.io', M); ok(x.status == 405, 'CORS: desde el cuaderno solo se lee');
}
console.log(fallos ? `✗ ${fallos} fallos` : '✓ API de códigos, profes y clases: todo bien');
process.exit(fallos ? 1 : 0);
