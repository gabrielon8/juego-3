/* =========================================================
   API de códigos de partida y panel del profe (Cloudflare
   Pages Functions + base de datos D1).
   Necesita en el proyecto:
     · un enlace (binding) D1 llamado  DB
     · una variable secreta  TEACHER_KEY  (la clave del profe principal)
   Profes y clases: el profe principal (TEACHER_KEY) crea profes (cada uno con su
   propia clave, que solo se guarda cifrada) y ve todas las clases. Cada profe crea
   sus clases y los códigos de sus alumnos, y solo ve a los suyos. Los alumnos no
   pueden crearse un código: lo da su profe.
   Solo se guarda: apodo, código, clase y la partida (sin nombres reales ni correos).
   Si falta DB, el juego funciona igual pero sin códigos.
   ========================================================= */
const WORDS = ['LUNA', 'SOL', 'MAR', 'NUBE', 'PINO', 'ROSA', 'LORO', 'GATO', 'PATO', 'OSO', 'LEON', 'FARO', 'TREN', 'VELA',
  'LIBRO', 'PLUMA', 'TINTA', 'MAPA', 'ROBLE', 'TRIGO', 'MIEL', 'FRESA', 'PERA', 'UVA', 'LIMON', 'COCO', 'NIEVE', 'VIENTO',
  'RAYO', 'TRUENO', 'PERLA', 'BRUJULA', 'CASTILLO', 'DRAGON', 'HADA', 'DUENDE', 'ZORRO', 'BUHO', 'TUCAN', 'DELFIN'];
const CODE_RE = /^[A-Z]{2,8}-\d{4}$/;
const MAX_BODY = 200000;
let ready = false;

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const num = (v, max = 1e6) => Math.max(0, Math.min(max, Math.floor(+v) || 0));
const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').slice(0, n);
const same = (a, b) => { a = String(a); b = String(b); let d = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return d === 0; };

async function init(db) {
  if (ready) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS players (
    code TEXT PRIMARY KEY, nick TEXT NOT NULL, save TEXT NOT NULL,
    lvl INTEGER, tut INTEGER, mq INTEGER, pq INTEGER, xq INTEGER, defeated INTEGER, coins INTEGER,
    place TEXT, goal TEXT, created_at INTEGER, updated_at INTEGER)`).run();
  try { await db.prepare('ALTER TABLE players ADD COLUMN sq INTEGER DEFAULT 0').run(); } catch (e) { /* ya existe */ }
  try { await db.prepare('ALTER TABLE players ADD COLUMN cq INTEGER DEFAULT 0').run(); } catch (e) { /* ya existe */ }
  try { await db.prepare('ALTER TABLE players ADD COLUMN tm INTEGER DEFAULT 0').run(); } catch (e) { /* ya existe */ }
  try { await db.prepare('ALTER TABLE players ADD COLUMN tc INTEGER DEFAULT 0').run(); } catch (e) { /* ya existe */ }
  for (const c of ['sellos', 'pr', 'ac']) try { await db.prepare(`ALTER TABLE players ADD COLUMN ${c} INTEGER DEFAULT 0`).run(); } catch (e) { /* ya existe */ } // sellos del pasaporte, preguntas contestadas y aciertos (a la primera)
  await db.prepare('CREATE TABLE IF NOT EXISTS config (k TEXT PRIMARY KEY, v TEXT)').run();
  try { await db.prepare('ALTER TABLE players ADD COLUMN class_id INTEGER DEFAULT 0').run(); } catch (e) { /* ya existe */ }
  await db.prepare('CREATE TABLE IF NOT EXISTS teachers (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, key_hash TEXT NOT NULL UNIQUE, created_at INTEGER)').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS classes (id INTEGER PRIMARY KEY AUTOINCREMENT, teacher_id INTEGER NOT NULL, name TEXT NOT NULL, ciudad INTEGER DEFAULT 0, cueva INTEGER DEFAULT 0, created_at INTEGER)').run();
  try { await db.prepare('ALTER TABLE classes ADD COLUMN libreta INTEGER DEFAULT 0').run(); } catch (e) { /* ya existe */ } // Cuaderno de repaso (cerrado hasta que el profe lo abra)
  // clase por defecto (id 1, del profe principal): recibe a los alumnos que ya existían y los interruptores que había antes
  const { results } = await db.prepare("SELECT k, v FROM config WHERE k IN ('ciudad','cueva')").all();
  const on = k => (results || []).find(r => r.k == k && r.v == '1') ? 1 : 0;
  await db.prepare("INSERT OR IGNORE INTO classes (id, teacher_id, name, ciudad, cueva, created_at) VALUES (1, 0, 'Mi clase', ?, ?, ?)").bind(on('ciudad'), on('cueva'), Date.now()).run();
  await db.prepare('UPDATE players SET class_id = 1 WHERE class_id IS NULL OR class_id = 0').run();
  ready = true;
}
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(x => x.toString(16).padStart(2, '0')).join('');
const KEYCH = 'abcdefghjkmnpqrstuvwxyz23456789';
function newKey() { const r = new Uint8Array(12); crypto.getRandomValues(r); const c = [...r].map(x => KEYCH[x % KEYCH.length]).join(''); return c.slice(0, 4) + '-' + c.slice(4, 8) + '-' + c.slice(8); }
/* quién es el profe de la petición: el principal (TEACHER_KEY) o uno creado por él (clave guardada cifrada) */
async function who(request, env) {
  const k = (request.headers.get('x-teacher-key') || '').trim();
  if (!k) return null;
  if (env.TEACHER_KEY && same(k, env.TEACHER_KEY)) return { id: 0, name: 'Profe principal', master: true };
  const row = await env.DB.prepare('SELECT id, name FROM teachers WHERE key_hash = ?').bind(await sha(k.toLowerCase())).first();
  return row ? { id: row.id, name: row.name, master: false } : null;
}
/* ¿puede este profe ver/cambiar esta clase? */
const mine = (me, cls) => !!cls && (me.master || cls.teacher_id == me.id);
const getClass = (db, id) => db.prepare('SELECT id, teacher_id, name, ciudad, cueva, libreta FROM classes WHERE id = ?').bind(num(id, 1e9)).first();
/* clase y profe de un código */
const ownerOf = (db, code) => db.prepare('SELECT p.code, p.class_id, c.teacher_id FROM players p LEFT JOIN classes c ON c.id = p.class_id WHERE p.code = ?').bind(code).first();
function newCode() {
  const r = new Uint32Array(2); crypto.getRandomValues(r);
  return WORDS[r[0] % WORDS.length] + '-' + String(1000 + (r[1] % 9000));
}
/* resumen que se muestra al profe (calculado en el servidor a partir de lo que manda el juego) */
function summary(body) {
  const s = body.sum || {};
  return { nick: txt(body.nick, 14) || '¿?', lvl: num(s.lvl, 99), tut: num(s.tut, 1), mq: num(s.mq, 9), pq: num(s.pq, 9), xq: num(s.xq, 9), sq: num(s.sq, 9), cq: num(s.cq, 99), tc: num(s.tc, 9), tm: num(s.tm, 1e7), sellos: num(s.sellos, 9), pr: num(s.pr, 1e6), ac: num(s.ac, 1e6),
    defeated: num(s.defeated, 99), coins: num(s.coins), place: txt(s.place, 40), goal: txt(s.goal, 200) };
}

/* El «Cuaderno del profesor» (otra web del profe) puede pedir el informe de sus alumnos con la clave del profe:
   solo esa dirección, solo /api/teacher y siempre con la cabecera X-Teacher-Key. */
const CUADERNO = ['https://gabrielon8.github.io'];
const corsFor = request => { const o = request.headers.get('origin') || ''; return CUADERNO.includes(o) ? { 'access-control-allow-origin': o, 'access-control-allow-headers': 'x-teacher-key, content-type', 'access-control-allow-methods': 'GET', 'access-control-max-age': '86400', vary: 'origin' } : null; };

export async function handle(request, env) {
  const cors = corsFor(request), path0 = new URL(request.url).pathname.replace(/\/+$/, '');
  if (cors && path0 == '/api/teacher') {
    if (request.method == 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method != 'GET') return json({ error: 'Solo lectura desde el cuaderno.' }, 405);
    const r = await handle0(request, env), h = new Headers(r.headers);
    for (const [k, v] of Object.entries(cors)) h.set(k, v);
    return new Response(r.body, { status: r.status, headers: h });
  }
  return handle0(request, env);
}

async function handle0(request, env) {
  const url = new URL(request.url), path = url.pathname.replace(/\/+$/, ''), method = request.method;
  if (!env.DB) return json({ ok: false, error: 'Falta la base de datos (enlace D1 llamado DB).' }, 503);
  try {
    await init(env.DB);
    const db = env.DB;
    if (path == '/api/ping') return json({ ok: true });

    /* interruptores de la ciudad y la cueva: son de cada clase. El juego los pide con su código (público); solo el profe de la clase los cambia */
    if (path == '/api/config') {
      if (method == 'GET') {
        const code = txt(url.searchParams.get('code'), 20).trim().toUpperCase();
        const row = CODE_RE.test(code) ? await db.prepare('SELECT c.ciudad, c.cueva, c.libreta FROM players p JOIN classes c ON c.id = p.class_id WHERE p.code = ?').bind(code).first() : null;
        return json({ ok: true, ciudad: !!(row && row.ciudad), cueva: !!(row && row.cueva), libreta: !!(row && row.libreta) });
      }
      if (method == 'POST') {
        const me = await who(request, env);
        if (!me) return json({ error: env.TEACHER_KEY ? 'Clave incorrecta.' : 'Falta la variable secreta TEACHER_KEY en Cloudflare.' }, env.TEACHER_KEY ? 401 : 503);
        let body; try { body = JSON.parse(await request.text()); } catch (e) { return json({ error: 'Datos no válidos.' }, 400); }
        const cls = await getClass(db, body.class_id || 1);
        if (!mine(me, cls)) return json({ error: 'Esa clase no es tuya.' }, 403);
        const done = {}; // se cambia solo lo que venga en el cuerpo: {ciudad}, {cueva} y/o {libreta}
        for (const k of ['ciudad', 'cueva', 'libreta']) if (typeof body[k] == 'boolean') {
          await db.prepare(`UPDATE classes SET ${k} = ? WHERE id = ?`).bind(body[k] ? 1 : 0, cls.id).run();
          done[k] = body[k];
        }
        return json({ ok: true, ...done });
      }
    }

    if (path == '/api/load' && method == 'GET') {
      const code = txt(url.searchParams.get('code'), 20).trim().toUpperCase();
      if (!CODE_RE.test(code)) return json({ error: 'Código no válido.' }, 400);
      const row = await db.prepare('SELECT save FROM players WHERE code = ?').bind(code).first();
      if (!row) return json({ error: 'No existe ese código. Pídele a tu profe el tuyo.' }, 404);
      if (!row.save) return json({ code, save: null, fresh: true }); // código sin estrenar: empieza una partida nueva
      return json({ code, save: JSON.parse(row.save) });
    }

    if (path == '/api/save' && method == 'POST') {
      const raw = await request.text();
      if (raw.length > MAX_BODY) return json({ error: 'Demasiado grande.' }, 413);
      let body; try { body = JSON.parse(raw); } catch (e) { return json({ error: 'Datos no válidos.' }, 400); }
      if (!body || typeof body.save != 'object' || !body.save || !body.save.name) return json({ error: 'Falta la partida.' }, 400);
      const m = summary(body), save = JSON.stringify(body.save), now = Date.now();
      const code = txt(body.code, 20).trim().toUpperCase();
      if (!code) return json({ error: 'Para guardar necesitas el código que te da tu profe.' }, 403); // los alumnos no se crean códigos
      if (!CODE_RE.test(code)) return json({ error: 'Código no válido.' }, 400);
      const r = await db.prepare(`UPDATE players SET nick=?, save=?, lvl=?, tut=?, mq=?, pq=?, xq=?, sq=?, cq=?, tc=?, tm=?, sellos=?, pr=?, ac=?, defeated=?, coins=?, place=?, goal=?, updated_at=? WHERE code=?`)
        .bind(m.nick, save, m.lvl, m.tut, m.mq, m.pq, m.xq, m.sq, m.cq, m.tc, m.tm, m.sellos, m.pr, m.ac, m.defeated, m.coins, m.place, m.goal, now, code).run();
      if (!r.meta || !r.meta.changes) return json({ error: 'Ese código ya no existe.' }, 404);
      return json({ code });
    }

    if (path == '/api/teacher') { // panel del profe: clave en la cabecera X-Teacher-Key
      const me = await who(request, env);
      if (!me) return json({ error: env.TEACHER_KEY ? 'Clave incorrecta.' : 'Falta la variable secreta TEACHER_KEY en Cloudflare.' }, env.TEACHER_KEY ? 401 : 503);
      const scope = me.master ? '' : ' AND c.teacher_id = ' + num(me.id, 1e9); // un profe solo ve a los alumnos de sus clases
      if (method == 'GET' && url.searchParams.get('class')) { // informe de clase: los aciertos de todos (sin apodos ni códigos; el panel los suma)
        const cid = num(url.searchParams.get('cid'), 1e9);
        const { results } = await db.prepare(`SELECT p.save FROM players p LEFT JOIN classes c ON c.id = p.class_id WHERE p.save <> ''${scope}${cid ? ' AND p.class_id = ' + cid : ''} LIMIT 1000`).all();
        const alumnos = [];
        for (const r of results) { try { const s = JSON.parse(r.save) || {}; if (s.stats && typeof s.stats == 'object') alumnos.push(s.stats); } catch (e) {} }
        return json({ alumnos });
      }
      if (method == 'GET' && url.searchParams.get('export')) { // para el Cuaderno del profesor: aciertos de cada alumno con su código (sin nombres)
        const { results } = await db.prepare(`SELECT p.code, p.nick, p.class_id, p.updated_at, p.save FROM players p LEFT JOIN classes c ON c.id = p.class_id WHERE p.save <> ''${scope} LIMIT 1000`).all();
        const alumnos = results.map(r => { let s = {}; try { s = JSON.parse(r.save) || {}; } catch (e) {} return { code: r.code, nick: r.nick, class_id: r.class_id, updated_at: r.updated_at, stats: s.stats && typeof s.stats == 'object' ? s.stats : {} }; });
        return json({ ok: true, alumnos, now: Date.now() });
      }
      if (method == 'GET' && url.searchParams.get('code')) { // informe de un alumno: sus aciertos por asignatura y tema
        const code = txt(url.searchParams.get('code'), 20).trim().toUpperCase();
        if (!CODE_RE.test(code)) return json({ error: 'Código no válido.' }, 400);
        const own = await ownerOf(db, code);
        if (!own) return json({ error: 'No existe ese código.' }, 404);
        if (!me.master && own.teacher_id != me.id) return json({ error: 'Ese alumno no es de tus clases.' }, 403);
        const row = await db.prepare('SELECT nick, lvl, tm, save FROM players WHERE code = ?').bind(code).first();
        let s = {}; try { s = JSON.parse(row.save) || {}; } catch (e) {}
        return json({ code, nick: row.nick, lvl: row.lvl, tm: row.tm, stats: s.stats && typeof s.stats == 'object' ? s.stats : {} });
      }
      if (method == 'GET') {
        const { results } = await db.prepare(`SELECT p.code, p.nick, p.lvl, p.tut, p.mq, p.pq, p.xq, p.sq, p.cq, p.tc, p.tm, p.sellos, p.pr, p.ac, p.defeated, p.coins, p.place, p.goal, p.created_at, p.updated_at, p.class_id, CASE WHEN p.save = '' THEN 1 ELSE 0 END AS fresh
          FROM players p LEFT JOIN classes c ON c.id = p.class_id WHERE 1 = 1${scope} ORDER BY p.updated_at DESC LIMIT 1000`).all();
        const cl = await db.prepare(`SELECT c.id, c.teacher_id, c.name, c.ciudad, c.cueva, c.libreta, COALESCE(t.name, 'Profe principal') AS teacher FROM classes c LEFT JOIN teachers t ON t.id = c.teacher_id WHERE 1 = 1${scope} ORDER BY c.teacher_id, c.id`).all();
        const out = { players: results, classes: cl.results.map(c => ({ ...c, ciudad: !!c.ciudad, cueva: !!c.cueva, libreta: !!c.libreta })), me, now: Date.now() };
        if (me.master) out.teachers = (await db.prepare('SELECT id, name, created_at FROM teachers ORDER BY id').all()).results;
        return json(out);
      }
      if (method == 'DELETE') {
        const code = txt(url.searchParams.get('code'), 20).trim().toUpperCase();
        if (!CODE_RE.test(code)) return json({ error: 'Código no válido.' }, 400);
        const own = await ownerOf(db, code);
        if (own && !me.master && own.teacher_id != me.id) return json({ error: 'Ese alumno no es de tus clases.' }, 403);
        await db.prepare('DELETE FROM players WHERE code = ?').bind(code).run();
        return json({ ok: true });
      }
      if (method == 'POST') { // acciones: crear clase, crear códigos, crear profes…
        let b; try { b = JSON.parse(await request.text()); } catch (e) { return json({ error: 'Datos no válidos.' }, 400); }
        const act = b && b.action;
        if (act == 'newClass') {
          const name = txt(b.name, 30).trim(); if (!name) return json({ error: 'Ponle un nombre a la clase.' }, 400);
          const tid = me.master && b.teacher_id != null ? num(b.teacher_id, 1e9) : me.id;
          if (tid && !(await db.prepare('SELECT id FROM teachers WHERE id = ?').bind(tid).first())) return json({ error: 'Ese profe no existe.' }, 404);
          const r = await db.prepare('INSERT INTO classes (teacher_id, name, ciudad, cueva, created_at) VALUES (?, ?, 0, 0, ?)').bind(tid, name, Date.now()).run();
          return json({ ok: true, id: r.meta && r.meta.last_row_id });
        }
        if (act == 'delClass') {
          const cls = await getClass(db, b.id);
          if (!mine(me, cls)) return json({ error: 'Esa clase no es tuya.' }, 403);
          const n = await db.prepare('SELECT COUNT(*) AS n FROM players WHERE class_id = ?').bind(cls.id).first();
          if (n && n.n > 0) return json({ error: 'La clase tiene alumnos: bórralos antes.' }, 409);
          await db.prepare('DELETE FROM classes WHERE id = ?').bind(cls.id).run();
          return json({ ok: true });
        }
        if (act == 'newCodes') { // el profe reparte los códigos: uno por alumno
          const cls = await getClass(db, b.class_id);
          if (!mine(me, cls)) return json({ error: 'Esa clase no es tuya.' }, 403);
          const codes = [], now = Date.now();
          if (Array.isArray(b.codes) && b.codes.length) { // la hoja ya tiene códigos (de la agenda): se conservan los mismos
            const lista = [...new Set(b.codes.slice(0, 60).map(x => String(x).toUpperCase().trim()))];
            if (lista.some(x => !CODE_RE.test(x))) return json({ error: 'Algún código no tiene el formato LUNA-1234.' }, 400);
            for (const code of lista) {
              const ya = await db.prepare('SELECT class_id FROM players WHERE code = ?').bind(code).first();
              if (ya && ya.class_id != cls.id) return json({ error: 'El código ' + code + ' ya pertenece a otra clase.' }, 409);
              if (!ya) await db.prepare("INSERT INTO players (code, nick, save, created_at, updated_at, class_id) VALUES (?, '', '', ?, ?, ?)").bind(code, now, now, cls.id).run();
              codes.push(code);
            }
            return json({ ok: true, codes });
          }
          const n = num(b.n, 60); if (n < 1) return json({ error: 'Indica cuántos códigos.' }, 400);
          for (let k = 0; k < n; k++) for (let i = 0; i < 20; i++) {
            const code = newCode();
            try { await db.prepare("INSERT INTO players (code, nick, save, created_at, updated_at, class_id) VALUES (?, '', '', ?, ?, ?)").bind(code, now, now, cls.id).run(); codes.push(code); break; }
            catch (e) { if (i == 19) throw e; }
          }
          return json({ ok: true, codes });
        }
        if (act == 'newTeacher' || act == 'resetKey') {
          if (!me.master) return json({ error: 'Solo el profe principal puede hacerlo.' }, 403);
          const key = newKey(), h = await sha(key);
          if (act == 'newTeacher') {
            const name = txt(b.name, 30).trim(); if (!name) return json({ error: 'Ponle un nombre al profe.' }, 400);
            const r = await db.prepare('INSERT INTO teachers (name, key_hash, created_at) VALUES (?, ?, ?)').bind(name, h, Date.now()).run();
            const tid = r.meta && r.meta.last_row_id;
            await db.prepare('INSERT INTO classes (teacher_id, name, ciudad, cueva, created_at) VALUES (?, ?, 0, 0, ?)').bind(tid, 'Mi clase', Date.now()).run();
            return json({ ok: true, id: tid, key });
          }
          const r = await db.prepare('UPDATE teachers SET key_hash = ? WHERE id = ?').bind(h, num(b.id, 1e9)).run();
          if (!r.meta || !r.meta.changes) return json({ error: 'Ese profe no existe.' }, 404);
          return json({ ok: true, key });
        }
        if (act == 'delTeacher') {
          if (!me.master) return json({ error: 'Solo el profe principal puede hacerlo.' }, 403);
          const tid = num(b.id, 1e9);
          const n = await db.prepare('SELECT COUNT(*) AS n FROM players p JOIN classes c ON c.id = p.class_id WHERE c.teacher_id = ?').bind(tid).first();
          if (n && n.n > 0) return json({ error: 'Ese profe tiene alumnos. Borra antes a sus alumnos.' }, 409);
          await db.prepare('DELETE FROM classes WHERE teacher_id = ?').bind(tid).run();
          await db.prepare('DELETE FROM teachers WHERE id = ?').bind(tid).run();
          return json({ ok: true });
        }
        return json({ error: 'Acción desconocida.' }, 400);
      }
    }
    return json({ error: 'No encontrado.' }, 404);
  } catch (e) {
    return json({ error: 'Error del servidor.' }, 500);
  }
}
export const onRequest = ({ request, env }) => handle(request, env);
