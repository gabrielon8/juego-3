/* =========================================================
   API de códigos de partida y panel del profe (Cloudflare
   Pages Functions + base de datos D1).
   Necesita en el proyecto de Pages:
     · un enlace (binding) D1 llamado  DB
     · una variable secreta  TEACHER_KEY  (la clave del profe)
   Solo se guarda: apodo, código y la partida (sin nombres
   reales ni correos). Si falta DB, el juego funciona igual
   pero sin códigos.
   ========================================================= */
const WORDS = ['LUNA', 'SOL', 'MAR', 'NUBE', 'PINO', 'ROSA', 'LORO', 'GATO', 'PATO', 'OSO', 'LEON', 'FARO', 'TREN', 'VELA',
  'LIBRO', 'PLUMA', 'TINTA', 'MAPA', 'ROBLE', 'TRIGO', 'MIEL', 'FRESA', 'PERA', 'UVA', 'LIMON', 'COCO', 'NIEVE', 'VIENTO',
  'RAYO', 'TRUENO', 'PERLA', 'BRUJULA', 'CASTILLO', 'DRAGON', 'HADA', 'DUENDE', 'ZORRO', 'BUHO', 'TUCAN', 'DELFIN'];
const CODE_RE = /^[A-Z]{2,8}-\d{4}$/;
const MAX_BODY = 20000;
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
  ready = true;
}
function newCode() {
  const r = new Uint32Array(2); crypto.getRandomValues(r);
  return WORDS[r[0] % WORDS.length] + '-' + String(1000 + (r[1] % 9000));
}
/* resumen que se muestra al profe (calculado en el servidor a partir de lo que manda el juego) */
function summary(body) {
  const s = body.sum || {};
  return { nick: txt(body.nick, 14) || '¿?', lvl: num(s.lvl, 99), tut: num(s.tut, 1), mq: num(s.mq, 9), pq: num(s.pq, 9), xq: num(s.xq, 9), sq: num(s.sq, 9), cq: num(s.cq, 9), tc: num(s.tc, 9), tm: num(s.tm, 1e7), sellos: num(s.sellos, 9), pr: num(s.pr, 1e6), ac: num(s.ac, 1e6),
    defeated: num(s.defeated, 99), coins: num(s.coins), place: txt(s.place, 40), goal: txt(s.goal, 200) };
}

export async function handle(request, env) {
  const url = new URL(request.url), path = url.pathname.replace(/\/+$/, ''), method = request.method;
  if (!env.DB) return json({ ok: false, error: 'Falta la base de datos (enlace D1 llamado DB).' }, 503);
  try {
    await init(env.DB);
    if (path == '/api/ping') return json({ ok: true });

    /* interruptor de la Ciudad de Concordia: el juego lo lee (público) y solo el profe lo cambia */
    if (path == '/api/config') {
      if (method == 'GET') {
        const { results } = await env.DB.prepare("SELECT k, v FROM config WHERE k IN ('ciudad','cueva')").all();
        const on = k => !!(results || []).find(r => r.k == k && r.v == '1');
        return json({ ok: true, ciudad: on('ciudad'), cueva: on('cueva') });
      }
      if (method == 'POST') {
        if (!env.TEACHER_KEY) return json({ error: 'Falta la variable secreta TEACHER_KEY en Cloudflare.' }, 503);
        if (!same(request.headers.get('x-teacher-key') || '', env.TEACHER_KEY)) return json({ error: 'Clave incorrecta.' }, 401);
        let body; try { body = JSON.parse(await request.text()); } catch (e) { return json({ error: 'Datos no válidos.' }, 400); }
        const done = {}; // se cambia solo lo que venga en el cuerpo: {ciudad} y/o {cueva}
        for (const k of ['ciudad', 'cueva']) if (typeof body[k] == 'boolean') {
          await env.DB.prepare("INSERT INTO config (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(k, body[k] ? '1' : '0').run();
          done[k] = body[k];
        }
        return json({ ok: true, ...done });
      }
    }

    if (path == '/api/load' && method == 'GET') {
      const code = txt(url.searchParams.get('code'), 20).trim().toUpperCase();
      if (!CODE_RE.test(code)) return json({ error: 'Código no válido.' }, 400);
      const row = await env.DB.prepare('SELECT save FROM players WHERE code = ?').bind(code).first();
      if (!row) return json({ error: 'No existe ese código.' }, 404);
      return json({ code, save: JSON.parse(row.save) });
    }

    if (path == '/api/save' && method == 'POST') {
      const raw = await request.text();
      if (raw.length > MAX_BODY) return json({ error: 'Demasiado grande.' }, 413);
      let body; try { body = JSON.parse(raw); } catch (e) { return json({ error: 'Datos no válidos.' }, 400); }
      if (!body || typeof body.save != 'object' || !body.save || !body.save.name) return json({ error: 'Falta la partida.' }, 400);
      const m = summary(body), save = JSON.stringify(body.save), now = Date.now();
      let code = txt(body.code, 20).trim().toUpperCase();
      if (code) {
        if (!CODE_RE.test(code)) return json({ error: 'Código no válido.' }, 400);
        const r = await env.DB.prepare(`UPDATE players SET nick=?, save=?, lvl=?, tut=?, mq=?, pq=?, xq=?, sq=?, cq=?, tc=?, tm=?, sellos=?, pr=?, ac=?, defeated=?, coins=?, place=?, goal=?, updated_at=? WHERE code=?`)
          .bind(m.nick, save, m.lvl, m.tut, m.mq, m.pq, m.xq, m.sq, m.cq, m.tc, m.tm, m.sellos, m.pr, m.ac, m.defeated, m.coins, m.place, m.goal, now, code).run();
        if (!r.meta || !r.meta.changes) return json({ error: 'Ese código ya no existe.' }, 404);
        return json({ code });
      }
      for (let i = 0; i < 12; i++) { // código nuevo (si choca con otro, se prueba otro)
        code = newCode();
        try {
          await env.DB.prepare(`INSERT INTO players (code, nick, save, lvl, tut, mq, pq, xq, sq, cq, tc, tm, sellos, pr, ac, defeated, coins, place, goal, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
            .bind(code, m.nick, save, m.lvl, m.tut, m.mq, m.pq, m.xq, m.sq, m.cq, m.tc, m.tm, m.sellos, m.pr, m.ac, m.defeated, m.coins, m.place, m.goal, now, now).run();
          return json({ code }, 201);
        } catch (e) { if (i == 11) throw e; }
      }
    }

    if (path == '/api/teacher') { // panel del profe: clave en la cabecera X-Teacher-Key
      if (!env.TEACHER_KEY) return json({ error: 'Falta la variable secreta TEACHER_KEY en Cloudflare.' }, 503);
      if (!same(request.headers.get('x-teacher-key') || '', env.TEACHER_KEY)) return json({ error: 'Clave incorrecta.' }, 401);
      if (method == 'GET' && url.searchParams.get('class')) { // informe de clase: los aciertos de todos (sin apodos ni códigos; el panel los suma)
        const { results } = await env.DB.prepare('SELECT save FROM players LIMIT 1000').all();
        const alumnos = [];
        for (const r of results) { try { const s = JSON.parse(r.save) || {}; if (s.stats && typeof s.stats == 'object') alumnos.push(s.stats); } catch (e) {} }
        return json({ alumnos });
      }
      if (method == 'GET' && url.searchParams.get('code')) { // informe de un alumno: sus aciertos por asignatura y tema
        const code = txt(url.searchParams.get('code'), 20).trim().toUpperCase();
        if (!CODE_RE.test(code)) return json({ error: 'Código no válido.' }, 400);
        const row = await env.DB.prepare('SELECT nick, lvl, tm, save FROM players WHERE code = ?').bind(code).first();
        if (!row) return json({ error: 'No existe ese código.' }, 404);
        let s = {}; try { s = JSON.parse(row.save) || {}; } catch (e) {}
        return json({ code, nick: row.nick, lvl: row.lvl, tm: row.tm, stats: s.stats && typeof s.stats == 'object' ? s.stats : {} });
      }
      if (method == 'GET') {
        const { results } = await env.DB.prepare('SELECT code, nick, lvl, tut, mq, pq, xq, sq, cq, tc, tm, sellos, pr, ac, defeated, coins, place, goal, created_at, updated_at FROM players ORDER BY updated_at DESC LIMIT 1000').all();
        return json({ players: results, now: Date.now() });
      }
      if (method == 'DELETE') {
        const code = txt(url.searchParams.get('code'), 20).trim().toUpperCase();
        if (!CODE_RE.test(code)) return json({ error: 'Código no válido.' }, 400);
        await env.DB.prepare('DELETE FROM players WHERE code = ?').bind(code).run();
        return json({ ok: true });
      }
    }
    return json({ error: 'No encontrado.' }, 404);
  } catch (e) {
    return json({ error: 'Error del servidor.' }, 500);
  }
}
export const onRequest = ({ request, env }) => handle(request, env);
